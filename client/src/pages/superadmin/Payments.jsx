import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Badge, Modal, PageHeader } from '../../components/UI';
import QRScannerPanel from '../../components/QRScannerPanel';
import { parseStudentQrPayload } from '../../utils/qrHelper';
import toast from 'react-hot-toast';
import { 
  Plus, 
  CreditCard, 
  DollarSign, 
  Receipt, 
  Calendar, 
  CheckCircle2, 
  User, 
  BookOpen, 
  ArrowUpRight,
  QrCode
} from 'lucide-react';

export default function SAPayments() {
  const [payments, setPayments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '', classId: '', amount: '', month: new Date().toLocaleString('default', { month: 'long' }), year: new Date().getFullYear(), paymentMethod: 'cash', notes: '', markPresent: true
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resP, resC, resS] = await Promise.all([
        api.get('/payments'),
        api.get('/classes'),
        api.get('/students?status=approved')
      ]);
      setPayments(resP.data.data || []);
      setClasses(resC.data.data || []);
      setStudents(resS.data.data || []);
    } catch (err) {
      toast.error('Failed to load payment records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClassSelect = (classId) => {
    const selected = classes.find(c => String(c.id) === String(classId));
    setFormData(prev => ({
      ...prev,
      classId,
      amount: selected ? selected.fee : prev.amount
    }));
  };

  const handleQrStudentScan = async (qrText) => {
    const { regNo } = parseStudentQrPayload(qrText);
    const matched = students.find(
      s => String(s.reg_no || '').toUpperCase() === regNo ||
           String(s.qr_code || '').toUpperCase() === qrText.trim().toUpperCase()
    );
    if (!matched) {
      toast.error(`No approved student found for "${regNo || qrText}"`);
      return;
    }
    setFormData(prev => ({ ...prev, studentId: String(matched.id) }));
    setShowQrScanner(false);
    toast.success(`Selected ${matched.full_name} (${matched.reg_no})`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/payments', formData);
      const receiptNo = res.data?.receiptNo;

      toast.success(
        formData.markPresent
          ? `Payment recorded (${receiptNo}) & Present updated!`
          : (res.data.message || 'Payment recorded successfully!')
      );
      setShowModal(false);
      setShowQrScanner(false);
      setFormData({
        studentId: '', classId: '', amount: '', month: new Date().toLocaleString('default', { month: 'long' }), year: new Date().getFullYear(), paymentMethod: 'cash', notes: '', markPresent: true
      });
      fetchData();
    } catch (err) {
      toast.error('Payment creation failed');
    }
  };

  const totalRevenue = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

  const columns = [
    { 
      key: 'receipt_no', 
      label: 'Receipt #',
      render: (r) => (
        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/50 flex items-center gap-1.5 w-max">
          <Receipt className="w-3.5 h-3.5 text-indigo-500" />
          {r.receipt_no}
        </span>
      )
    },
    { 
      key: 'student_name', 
      label: 'Student / Account',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-slate-100 block">{r.student_name}</span>
          <span className="text-[11px] font-mono text-slate-400">{r.reg_no}</span>
        </div>
      )
    },
    { 
      key: 'class_name', 
      label: 'Class Batch',
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
          {r.class_name}
        </span>
      )
    },
    { 
      key: 'amount', 
      label: 'Paid Amount',
      render: (r) => (
        <span className="font-black text-emerald-600 dark:text-emerald-400 text-xs">
          Rs. {Number(r.amount).toLocaleString()}
        </span>
      )
    },
    { 
      key: 'period', 
      label: 'Billing Cycle',
      render: (r) => (
        <span className="text-slate-600 dark:text-slate-400 text-xs font-semibold flex items-center gap-1">
          <Calendar className="w-3 h-3 text-slate-400" />
          {r.fee_type === 'per_class'
            ? `Per Day (${(r.attendance_date || r.payment_date || '').split('T')[0]})`
            : `${r.month} ${r.year}`}
        </span>
      )
    },
    { 
      key: 'payment_method', 
      label: 'Channel',
      render: (r) => {
        const m = (r.payment_method || 'cash').toLowerCase();
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {m.replace('_', ' ')}
          </span>
        );
      }
    },
    { 
      key: 'status', 
      label: 'Payment Status',
      render: (r) => <Badge status={r.status || 'paid'} />
    }
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="Fee Transactions & Receipts"
        subtitle="Manage institute cash collection, digital bank vouchers, and print monthly receipts."
        icon={CreditCard}
        badge={`Rs. ${totalRevenue.toLocaleString()} Total Collected`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => { setShowQrScanner(true); setShowModal(true); }}
              className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
            >
              <QrCode className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Scan QR to Pay
            </button>
            <button 
              onClick={() => { setShowQrScanner(false); setShowModal(true); }} 
              className="btn-primary flex items-center gap-2 text-xs py-2 px-3.5"
            >
              <Plus className="w-4 h-4" /> Issue New Receipt
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Total Receipts: <strong className="text-slate-900 dark:text-white">{payments.length}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>Active Enrolled Students: <strong className="text-slate-900 dark:text-white">{students.length}</strong></span>
          </div>
        </div>
      </PageHeader>

      <div className="card">
        <DataTable 
          columns={columns} 
          data={payments} 
          loading={loading}
          searchPlaceholder="Search by receipt number, student name, reg no, class..."
          emptyMessage="No tuition fee transactions recorded yet."
        />
      </div>

      {/* Record Payment Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => { setShowModal(false); setShowQrScanner(false); }} 
        title="Issue Fee Receipt"
        subtitle="Record fee payment and optionally mark Present"
        icon={CreditCard}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500">
              Select student manually or scan their QR Card
            </span>
            <button
              type="button"
              onClick={() => setShowQrScanner(v => !v)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              <QrCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {showQrScanner ? 'Hide QR Scanner' : 'Scan Student QR'}
            </button>
          </div>

          {showQrScanner && (
            <QRScannerPanel onScan={handleQrStudentScan} />
          )}

          <div>
            <label className="label">Enrolled Student *</label>
            <select 
              required 
              value={formData.studentId} 
              onChange={(e) => setFormData({...formData, studentId: e.target.value})} 
              className="input"
            >
              <option value="">Select Student</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.reg_no} — {s.full_name} ({s.grade || 'General'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Tuition Class *</label>
            <select 
              required 
              value={formData.classId} 
              onChange={(e) => handleClassSelect(e.target.value)} 
              className="input"
            >
              <option value="">Select Class Batch</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.class_name} — Rs. {c.fee} ({c.teacher_name})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Amount (Rs.) *</label>
              <input 
                type="number" 
                required 
                value={formData.amount} 
                onChange={(e) => setFormData({...formData, amount: e.target.value})} 
                className="input" 
                placeholder="e.g. 3500"
              />
            </div>
            <div>
              <label className="label">Payment Mode</label>
              <select 
                value={formData.paymentMethod} 
                onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})} 
                className="input"
              >
                <option value="cash">Cash (Counter)</option>
                <option value="bank_transfer">Bank Slip Transfer</option>
                <option value="online">Online Card Gateway</option>
              </select>
            </div>
            <div>
              <label className="label">Billing Month</label>
              <select 
                value={formData.month} 
                onChange={(e) => setFormData({...formData, month: e.target.value})} 
                className="input"
              >
                {['January','February','March','April','May','June','July','August','September','October','November','December'].map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <input 
                type="number" 
                value={formData.year} 
                onChange={(e) => setFormData({...formData, year: e.target.value})} 
                className="input" 
              />
            </div>
          </div>

          <div>
            <label className="label">Receipt Remarks (Optional)</label>
            <input 
              type="text" 
              value={formData.notes} 
              onChange={(e) => setFormData({...formData, notes: e.target.value})} 
              className="input" 
              placeholder="e.g. Paid in full at desk, slip verified" 
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
            <input
              type="checkbox"
              checked={Boolean(formData.markPresent)}
              onChange={(e) => setFormData({ ...formData, markPresent: e.target.checked })}
              className="rounded border-slate-300 text-emerald-600"
            />
            Also mark today&apos;s class attendance as Present
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={() => { setShowModal(false); setShowQrScanner(false); }} 
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary text-xs"
            >
              <Receipt className="w-4 h-4 mr-1" /> Generate Receipt
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
