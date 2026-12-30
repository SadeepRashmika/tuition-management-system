import { useState } from 'react';
import { 
  ArrowUpRight, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  X, 
  ChevronsLeft, 
  ChevronsRight, 
  Inbox,
  Filter
} from 'lucide-react';

/* ─── Premium Elevated Stat Card ─── */
export function StatCard({ title, value, icon: Icon, color = 'blue', subtitle, change, onClick }) {
  const themes = {
    blue: {
      bg: 'from-indigo-500/10 via-indigo-600/5 to-transparent dark:from-indigo-500/20 dark:via-indigo-900/10 dark:to-transparent',
      iconBg: 'bg-gradient-to-tr from-indigo-600 to-blue-600 text-white shadow-indigo-500/25',
      border: 'border-indigo-100/90 dark:border-indigo-900/40 hover:border-indigo-300 dark:hover:border-indigo-700/60',
      glow: 'bg-indigo-500',
      text: 'text-indigo-600 dark:text-indigo-400'
    },
    purple: {
      bg: 'from-violet-500/10 via-purple-600/5 to-transparent dark:from-violet-500/20 dark:via-purple-900/10 dark:to-transparent',
      iconBg: 'bg-gradient-to-tr from-violet-600 to-purple-600 text-white shadow-violet-500/25',
      border: 'border-violet-100/90 dark:border-violet-900/40 hover:border-violet-300 dark:hover:border-violet-700/60',
      glow: 'bg-violet-500',
      text: 'text-violet-600 dark:text-violet-400'
    },
    green: {
      bg: 'from-emerald-500/10 via-emerald-600/5 to-transparent dark:from-emerald-500/20 dark:via-emerald-900/10 dark:to-transparent',
      iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-emerald-500/25',
      border: 'border-emerald-100/90 dark:border-emerald-900/40 hover:border-emerald-300 dark:hover:border-emerald-700/60',
      glow: 'bg-emerald-500',
      text: 'text-emerald-600 dark:text-emerald-400'
    },
    orange: {
      bg: 'from-amber-500/10 via-amber-600/5 to-transparent dark:from-amber-500/20 dark:via-amber-900/10 dark:to-transparent',
      iconBg: 'bg-gradient-to-tr from-amber-600 to-orange-600 text-white shadow-amber-500/25',
      border: 'border-amber-100/90 dark:border-amber-900/40 hover:border-amber-300 dark:hover:border-amber-700/60',
      glow: 'bg-amber-500',
      text: 'text-amber-600 dark:text-amber-400'
    },
    rose: {
      bg: 'from-rose-500/10 via-rose-600/5 to-transparent dark:from-rose-500/20 dark:via-rose-900/10 dark:to-transparent',
      iconBg: 'bg-gradient-to-tr from-rose-600 to-pink-600 text-white shadow-rose-500/25',
      border: 'border-rose-100/90 dark:border-rose-900/40 hover:border-rose-300 dark:hover:border-rose-700/60',
      glow: 'bg-rose-500',
      text: 'text-rose-600 dark:text-rose-400'
    }
  };

  const t = themes[color] || themes.blue;

  return (
    <div 
      onClick={onClick}
      className={`card card-hover group relative overflow-hidden bg-gradient-to-br ${t.bg} border ${t.border} p-5 ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Dynamic Digital Corner Glow */}
      <div className={`absolute -right-8 -top-8 w-28 h-28 rounded-full blur-2xl opacity-20 group-hover:opacity-50 transition-opacity pointer-events-none ${t.glow}`} />
      
      <div className="relative flex items-center justify-between mb-3.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</span>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 ${t.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      
      <div className="relative flex items-baseline gap-2">
        <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
        {change && (
          <span className="inline-flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
            <ArrowUpRight className="w-3 h-3 mr-0.5" /> {change}
          </span>
        )}
      </div>
      
      {subtitle && (
        <p className="relative text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400/60" />
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ─── Standardized Cinematic Page Header ─── */
export function PageHeader({ title, subtitle, icon: Icon, badge, actions, children }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white via-indigo-50/30 to-white dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 md:p-6 shadow-sm">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-64 h-32 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          {Icon && (
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 flex-shrink-0">
              <Icon className="w-6 h-6" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h1>
              {badge && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{subtitle}</p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-2.5 flex-wrap flex-shrink-0">
            {actions}
          </div>
        )}
      </div>

      {children && (
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
          {children}
        </div>
      )}
    </div>
  );
}

/* ─── Ultra Sleek Modal with Scale-In Animation ─── */
export function Modal({ isOpen, onClose, title, subtitle, icon: Icon, children, size = 'md' }) {
  if (!isOpen) return null;
  const sizes = { 
    sm: 'max-w-md', 
    md: 'max-w-lg', 
    lg: 'max-w-2xl', 
    xl: 'max-w-4xl',
    full: 'max-w-5xl' 
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Frosted Glass Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-md transition-opacity animate-in fade-in duration-200" 
        onClick={onClose} 
      />
      
      {/* Modal Dialog */}
      <div className={`relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full ${sizes[size]} max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200`}>
        {/* Accent top gradient line */}
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500" />
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-850/60">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
              {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

/* ─── Modern Loading Spinner ─── */
export function LoadingSpinner({ text = 'Loading records...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3.5">
      <div className="relative">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-100 dark:border-slate-800" />
        <div className="w-10 h-10 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin absolute top-0 left-0" />
        <div className="w-4 h-4 rounded-full bg-indigo-500/20 absolute top-3 left-3 animate-ping" />
      </div>
      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 animate-pulse">{text}</p>
    </div>
  );
}

/* ─── Modern Empty State ─── */
export function EmptyState({ icon: Icon = Inbox, title = 'No records found', description = 'There are no items matching your criteria at this moment.', actionText, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-50 to-violet-50 dark:from-slate-800 dark:to-slate-850 flex items-center justify-center mb-3.5 border border-indigo-100 dark:border-slate-700 shadow-sm">
        <Icon className="w-8 h-8 text-indigo-500 dark:text-indigo-400" />
      </div>
      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">{title}</h3>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">{description}</p>}
      {actionText && onAction && (
        <button onClick={onAction} className="btn-primary mt-4 text-xs py-1.5 px-3.5">
          {actionText}
        </button>
      )}
    </div>
  );
}

/* ─── Glowing Status Badges ─── */
export function Badge({ status, size = 'sm' }) {
  if (!status) return null;
  const s = String(status).toLowerCase();
  
  if (['approved', 'active', 'present', 'paid', 'graded', 'published', 'completed', 'live'].includes(s)) {
    return (
      <span className="badge-green">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        {status}
      </span>
    );
  }
  if (['pending', 'late', 'partial', 'submitted', 'in_progress', 'scheduled'].includes(s)) {
    return (
      <span className="badge-yellow">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        {status}
      </span>
    );
  }
  if (['rejected', 'inactive', 'absent', 'unpaid', 'cancelled', 'deleted'].includes(s)) {
    return (
      <span className="badge-red">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        {status}
      </span>
    );
  }
  return (
    <span className="badge-blue">
      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
      {status}
    </span>
  );
}

/* ─── Interactive Delete / Confirmation Dialog ─── */
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm Delete', type = 'danger' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-md animate-in fade-in duration-200" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="h-1 w-full bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 absolute top-0 left-0" />
        
        <div className="flex items-center gap-3.5 mb-3.5 pt-1 text-rose-600 dark:text-rose-400">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center shadow-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">Irreversible Action</span>
          </div>
        </div>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">{message}</p>
        
        <div className="flex gap-2.5 justify-end">
          <button onClick={onClose} className="btn-secondary text-xs py-2 px-3.5">
            Cancel
          </button>
          <button onClick={onConfirm} className={type === 'danger' ? 'btn-danger text-xs py-2 px-4' : 'btn-primary text-xs py-2 px-4'}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Cinematic Modern DataTable ─── */
export function DataTable({ 
  columns, 
  data = [], 
  loading, 
  searchable = true, 
  searchPlaceholder = 'Search records...', 
  extraHeader, 
  emptyMessage = 'No records match your criteria.' 
}) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const normalizedQuery = search.trim().toLowerCase();
  const filtered = searchable && normalizedQuery
    ? data.filter(row =>
        Object.values(row).some(v => {
          if (v === null || v === undefined) return false;
          const text = typeof v === 'object' ? JSON.stringify(v) : String(v);
          return text.toLowerCase().includes(normalizedQuery);
        })
      )
    : data;

  const totalPages = Math.ceil(filtered.length / perPage) || 1;
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;
  const endIdx = Math.min(startIdx + perPage, filtered.length);
  const pageData = filtered.slice(startIdx, endIdx);

  if (loading) return <LoadingSpinner />;

  // Generate page numbers array for rich pagination
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (safePage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (safePage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="space-y-3.5">
      {/* Table Toolbar */}
      {(searchable || extraHeader) && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {searchable ? (
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input 
                type="text" 
                placeholder={searchPlaceholder} 
                value={search} 
                onChange={e => { setSearch(e.target.value); setPage(1); }} 
                className="input pl-10 pr-8 text-xs py-2 w-full rounded-xl" 
              />
              {search && (
                <button 
                  type="button"
                  onClick={() => { setSearch(''); setPage(1); }} 
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : <div />}

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            {extraHeader}
            <div className="px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Total: <span className="text-indigo-600 dark:text-indigo-400">{filtered.length}</span> {filtered.length === 1 ? 'entry' : 'entries'}
            </div>
          </div>
        </div>
      )}

      {/* Modern High-End Table Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 shadow-sm backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 dark:bg-slate-800/70 border-b border-slate-200/90 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                {columns.map(col => (
                  <th 
                    key={col.key} 
                    className={`px-4.5 py-3.5 whitespace-nowrap ${col.className || ''}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {pageData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12">
                    <EmptyState 
                      title={search ? 'No matching records' : 'No entries available'} 
                      description={search ? `No items matched your query "${search}". Try adjusting your keywords.` : emptyMessage}
                      actionText={search ? 'Clear Search Filter' : null}
                      onAction={search ? () => { setSearch(''); setPage(1); } : null}
                    />
                  </td>
                </tr>
              ) : (
                pageData.map((row, i) => (
                  <tr 
                    key={row.id || i} 
                    className="hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition-colors group"
                  >
                    {columns.map(col => (
                      <td 
                        key={col.key} 
                        className={`px-4.5 py-3.5 font-medium text-slate-700 dark:text-slate-300 ${col.className || ''}`}
                      >
                        {col.render ? col.render(row) : (row[col.key] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Advanced Professional Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs">
          <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">
            Showing <span className="font-bold text-slate-800 dark:text-slate-200">{filtered.length === 0 ? 0 : startIdx + 1}</span> to <span className="font-bold text-slate-800 dark:text-slate-200">{endIdx}</span> of <span className="font-bold text-slate-800 dark:text-slate-200">{filtered.length}</span> results
          </p>

          <div className="flex items-center gap-1.5">
            {/* First Page */}
            <button 
              onClick={() => setPage(1)} 
              disabled={safePage === 1} 
              className="p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              title="First Page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>

            {/* Previous */}
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))} 
              disabled={safePage === 1} 
              className="p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {/* Numeric page pills */}
            <div className="flex items-center gap-1 px-1">
              {getPageNumbers().map((pNum, idx) => {
                if (pNum === '...') {
                  return <span key={`ellipsis-${idx}`} className="px-1 text-slate-400">...</span>;
                }
                const isActive = pNum === safePage;
                return (
                  <button
                    key={`page-${pNum}`}
                    onClick={() => setPage(pNum)}
                    className={`min-w-[28px] h-7 px-2 rounded-lg text-xs font-bold transition ${
                      isActive 
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30' 
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}
            </div>

            {/* Next */}
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
              disabled={safePage === totalPages} 
              className="p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Last Page */}
            <button 
              onClick={() => setPage(totalPages)} 
              disabled={safePage === totalPages} 
              className="p-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              title="Last Page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
