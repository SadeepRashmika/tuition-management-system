import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { StatCard, LoadingSpinner, PageHeader } from '../../components/UI';
import { 
  DollarSign, 
  Calendar, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Award, 
  CheckCircle2, 
  XCircle,
  Download
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

export default function SAReports() {
  const [data, setData] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/financial'),
      api.get('/reports/attendance/summary')
    ])
      .then(([resF, resA]) => {
        setData(resF.data.data);
        setAttendance(resA.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Compiling financial & attendance analytics..." />;

  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = (data?.byMonth || []).map(m => ({
    name: monthNames[m.month] || `M${m.month}`,
    amount: Number(m.total)
  }));

  const handleExport = () => {
    toast.success('Report snapshot generated and ready for print!');
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Financial & Attendance Analytics"
        subtitle="Institutional revenue breakdowns, seasonal trends, and class attendance compliance."
        icon={BarChart3}
        badge="Realtime Ledger"
        actions={
          <button 
            onClick={handleExport}
            className="btn-secondary text-xs flex items-center gap-2 py-2 px-3.5"
          >
            <Download className="w-4 h-4 text-indigo-500" /> Export / Print Report
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard 
          title="Today's Collection" 
          value={`Rs. ${Number(data?.daily || 0).toLocaleString()}`} 
          icon={DollarSign} 
          color="green" 
          subtitle="Processed today"
          change="+14.2%"
        />
        <StatCard 
          title="Current Month" 
          value={`Rs. ${Number(data?.monthly || 0).toLocaleString()}`} 
          icon={TrendingUp} 
          color="blue" 
          subtitle="Gross monthly revenue"
          change="+8.5%"
        />
        <StatCard 
          title="Annual Gross" 
          value={`Rs. ${Number(data?.annual || 0).toLocaleString()}`} 
          icon={Award} 
          color="purple" 
          subtitle="Cumulative yearly turnover"
        />
      </div>

      {/* Monthly Chart Card */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Monthly Revenue Trend</h3>
            <p className="text-xs text-slate-400">Monthly fees distribution across active semesters</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            Current Year
          </span>
        </div>
        
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#888' }} />
              <YAxis tick={{ fontSize: 12, fill: '#888' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#334155', 
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
                formatter={(value) => [`Rs. ${Number(value).toLocaleString()}`, 'Income']} 
              />
              <Bar 
                dataKey="amount" 
                fill="#6366f1" 
                radius={[6, 6, 0, 0]} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Attendance Summary Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Class Attendance Summary</h3>
            <p className="text-xs text-slate-400">Total session attendance participation rates</p>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {attendance.length} Classes Monitored
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 dark:bg-slate-800/70 border-b border-slate-200/90 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Batch Code</th>
                <th className="px-4 py-3">Class Title</th>
                <th className="px-4 py-3 text-center">Total Scans</th>
                <th className="px-4 py-3 text-center text-emerald-600 dark:text-emerald-400">Present</th>
                <th className="px-4 py-3 text-center text-rose-600 dark:text-rose-400">Absent</th>
                <th className="px-4 py-3 text-right">Attendance Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
              {attendance.map((a, i) => {
                const total = Number(a.total_records) || 0;
                const present = Number(a.present) || 0;
                const rate = total > 0 ? Math.round((present / total) * 100) : 0;
                return (
                  <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {a.class_no}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800 dark:text-slate-200">
                      {a.class_name}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-slate-700 dark:text-slate-300">
                      {a.total_records}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                        <CheckCircle2 className="w-3 h-3" /> {a.present}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-md">
                        <XCircle className="w-3 h-3" /> {a.absent}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        rate >= 80 
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : rate >= 60 
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                      }`}>
                        {rate}% Attendance
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
