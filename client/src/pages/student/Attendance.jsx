import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { LoadingSpinner, Badge } from '../../components/UI';
import toast from 'react-hot-toast';

export default function StudentAttendance() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/my/profile').then(res => {
      const p = res.data.data;
      setProfile(p);
      if (p?.id) {
        api.get(`/attendance/student/${p.id}`).then(resA => {
          setAttendance(resA.data.data || []);
          setSummary(resA.data.summary || []);
        }).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800 dark:text-white">My Attendance Record</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {summary.map((s, i) => {
          return (
            <div key={i} className="card space-y-2">
              <span className="font-mono text-xs text-primary-600 font-semibold">{s.class_no}</span>
              <h4 className="font-semibold text-gray-800 dark:text-white">{s.class_name}</h4>
              <div className="flex justify-between text-xs text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-700">
                <span>Sessions Present: <b className="text-green-600">{s.present}</b></span>
                <span className="text-emerald-600 font-semibold">QR Verified</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Attendance History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Class</th>
                <th className="px-4 py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {attendance.map((a, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 font-mono">{a.date?.split('T')[0]}</td>
                  <td className="px-4 py-2 font-medium">{a.class_name}</td>
                  <td className="px-4 py-2 text-center"><Badge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
