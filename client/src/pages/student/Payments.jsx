import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Badge } from '../../components/UI';
import toast from 'react-hot-toast';

export default function StudentPayments() {
  const [profile, setProfile] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/my/profile').then(res => {
      const p = res.data.data;
      setProfile(p);
      if (p?.id) {
        api.get(`/payments/student/${p.id}`).then(resP => {
          setPayments(resP.data.data || []);
        }).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'receipt_no', label: 'Receipt No' },
    { key: 'class_name', label: 'Class' },
    { key: 'amount', label: 'Amount', render: (r) => `Rs. ${Number(r.amount).toLocaleString()}` },
    { key: 'period', label: 'Month', render: (r) => `${r.month} ${r.year}` },
    { key: 'payment_date', label: 'Date', render: (r) => r.payment_date?.split('T')[0] },
    { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> }
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800 dark:text-white">Fee Payment Records</h2>
      <div className="card">
        <DataTable columns={columns} data={payments} loading={loading} />
      </div>
    </div>
  );
}
