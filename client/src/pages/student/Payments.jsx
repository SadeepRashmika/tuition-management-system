import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { LoadingSpinner, Badge } from '../../components/UI';
import { CreditCard, Receipt, Calendar, CheckCircle2 } from 'lucide-react';

export default function StudentPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/my/profile').then(res => {
      const p = res.data.data;
      if (p?.id) {
        api.get(`/payments/student/${p.id}`).then(resP => {
          setPayments(resP.data.data || []);
        }).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading your fee receipts..." />;

  const totalPaid = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Fee Payment Receipts
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Track your monthly tuition fee payments and digital receipts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs">
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold block text-[10px] uppercase">Total Paid</span>
            <span className="text-base font-black text-emerald-700 dark:text-emerald-300">
              Rs. {totalPaid.toLocaleString()}
            </span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-semibold block text-[10px] uppercase">Receipts</span>
            <span className="text-base font-black text-slate-900 dark:text-white">{payments.length}</span>
          </div>
        </div>
      </div>

      {/* Receipts Grid / List */}
      {payments.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-14 text-center">
          <Receipt className="w-12 h-12 mx-auto mb-2.5 text-amber-400/50" />
          <p className="text-sm font-bold text-slate-800 dark:text-white">No payment receipts yet</p>
          <p className="text-xs text-slate-400 mt-1">
            Your paid monthly receipts will appear here as soon as fees are recorded.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {payments.map((p, idx) => (
            <div
              key={p.id || idx}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden"
            >
              <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500 absolute top-0 left-0" />
              <div className="flex items-start justify-between gap-3 pt-1">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg">
                    <Receipt className="w-3.5 h-3.5" /> {p.receipt_no}
                  </span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base mt-2">
                    {p.class_name || 'Tuition Class'}
                  </h3>
                </div>
                <Badge status={p.status || 'paid'} />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="space-y-0.5">
                  <p className="text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    {p.month} {p.year}
                  </p>
                  {p.payment_date && (
                    <p className="text-[11px] text-slate-400 font-mono">
                      Paid on {p.payment_date.split('T')[0]}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Rs. {Number(p.amount || 0).toLocaleString()}
                  </span>
                  {p.payment_method && (
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      {String(p.payment_method).replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
