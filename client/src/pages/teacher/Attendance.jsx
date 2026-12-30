import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Check,
  Save,
  CheckCircle2,
  Users,
  Search,
  CheckCheck,
  QrCode,
  Volume2,
  VolumeX,
  AlertTriangle,
  CreditCard,
  ScanLine,
  UserCheck,
  Receipt,
  X
} from 'lucide-react';
import { PageHeader, LoadingSpinner, Modal } from '../../components/UI';
import QRScannerPanel from '../../components/QRScannerPanel';
import { playScanBeep, getLocalDateString } from '../../utils/qrHelper';

export default function TeacherAttendance() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const isCardMarker = user?.role === 'card_marker';

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(() => getLocalDateString());
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [markedViaMap, setMarkedViaMap] = useState({});
  const [markedAtMap, setMarkedAtMap] = useState({});
  const [paidStudentMap, setPaidStudentMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // QR Scanner & SMS UI states
  const [showScanner, setShowScanner] = useState(
    () => isCardMarker || searchParams.get('mode') === 'qr'
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastScanResult, setLastScanResult] = useState(null);
  const [recentScans, setRecentScans] = useState([]);

  // Quick Fee Collection Modal
  const [feeModalStudent, setFeeModalStudent] = useState(null);
  const [feeForm, setFeeForm] = useState({
    amount: '',
    month: new Date().toLocaleString('en-US', { month: 'long' }),
    year: new Date().getFullYear(),
    paymentMethod: 'cash',
    notes: ''
  });
  const [collectingFee, setCollectingFee] = useState(false);

  useEffect(() => {
    const endpoint = isCardMarker ? '/classes' : '/classes/my';
    api.get(endpoint).then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      const paramClassId = searchParams.get('classId');
      if (paramClassId && cls.some(c => String(c.id) === String(paramClassId))) {
        setSelectedClass(paramClassId);
      } else if (cls.length > 0) {
        setSelectedClass(cls[0].id);
      }
    });
  }, [isCardMarker]);

  const currentClassObj = classes.find(c => String(c.id) === String(selectedClass));
  const isPerClass = currentClassObj?.fee_type === 'per_class';
  const canCollectPayment = !isCardMarker || isPerClass;

  const loadData = useCallback(async () => {
    if (!selectedClass) return;
    setLoading(true);
    try {
      const [enrolledRes, attRes, paymentsRes] = await Promise.all([
        api.get(`/enrollments/class/${selectedClass}`),
        api.get(`/attendance/class/${selectedClass}/date/${date}`),
        api.get('/payments')
      ]);

      const approved = (enrolledRes.data.data || []).filter(e => e.status === 'approved');
      setStudents(approved);

      const map = {};
      const viaMap = {};
      const timeMap = {};
      (attRes.data.data || []).forEach(a => {
        if (a.status === 'present') {
          map[a.student_id] = 'present';
          if (a.marked_via) viaMap[a.student_id] = a.marked_via;
          if (a.marked_at || a.timestamp) timeMap[a.student_id] = a.marked_at || a.timestamp;
        }
      });
      setAttendance(map);
      setMarkedViaMap(viaMap);
      setMarkedAtMap(timeMap);

      const now = new Date();
      const currentMonth = now.toLocaleString('en-US', { month: 'long' }).toLowerCase();
      const currentYear = now.getFullYear();
      const classIsPerClass = currentClassObj?.fee_type === 'per_class';
      const pMap = {};
      (paymentsRes.data.data || []).forEach(p => {
        if (String(p.class_id) !== String(selectedClass) || p.status !== 'paid') return;
        const matched = classIsPerClass
          ? (p.attendance_date === date || p.payment_date === date)
          : (String(p.month || '').toLowerCase() === currentMonth && Number(p.year) === currentYear);
        if (matched) {
          pMap[String(p.student_id)] = true;
          if (p.reg_no) pMap[String(p.reg_no).toUpperCase()] = true;
        }
      });
      setPaidStudentMap(pMap);
    } catch (err) {
      toast.error('Failed to load class attendance');
    } finally {
      setLoading(false);
    }
  }, [selectedClass, date, currentClassObj?.fee_type]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markStudentPresent = async (enrollmentRow) => {
    const sid = enrollmentRow.student_id;
    setAttendance(prev => ({ ...prev, [sid]: 'present' }));
    setMarkedViaMap(prev => ({ ...prev, [sid]: prev[sid] || 'manual' }));
    setMarkedAtMap(prev => ({ ...prev, [sid]: new Date().toISOString() }));

    try {
      await api.post('/attendance/bulk', {
        classId: selectedClass,
        date,
        records: [{
          studentId: sid,
          full_name: enrollmentRow.full_name,
          reg_no: enrollmentRow.reg_no,
          status: 'present',
          marked_via: markedViaMap[sid] || 'manual'
        }]
      });
      toast.success(`${enrollmentRow.full_name} marked Present`);
    } catch (err) {
      toast.error(err?.message || 'Failed to save attendance');
      loadData();
    }
  };

  const clearStudentPresent = async (enrollmentRow) => {
    const sid = enrollmentRow.student_id;
    setAttendance(prev => {
      const copy = { ...prev };
      delete copy[sid];
      return copy;
    });
    setMarkedViaMap(prev => ({ ...prev, [sid]: '' }));

    try {
      await api.post('/attendance/bulk', {
        classId: selectedClass,
        date,
        records: [{ studentId: sid, status: '', marked_via: 'manual' }]
      });
      toast.success(`Cleared attendance for ${enrollmentRow.full_name}`);
    } catch (err) {
      toast.error(err?.message || 'Failed to clear attendance');
      loadData();
    }
  };

  const handleMarkAllPresent = async () => {
    if (!selectedClass || students.length === 0) return;
    const updated = {};
    const viaUpdated = {};
    const records = students.map(s => {
      updated[s.student_id] = 'present';
      viaUpdated[s.student_id] = markedViaMap[s.student_id] || 'manual';
      return {
        studentId: s.student_id,
        full_name: s.full_name,
        reg_no: s.reg_no,
        status: 'present',
        marked_via: viaUpdated[s.student_id]
      };
    });
    setAttendance(updated);
    setMarkedViaMap(viaUpdated);
    try {
      await api.post('/attendance/bulk', {
        classId: selectedClass,
        date,
        records
      });
      toast.success(`Saved all ${students.length} students as Present!`);
    } catch (err) {
      toast.error(err?.message || 'Failed to save attendance');
      loadData();
    }
  };

  const handleSave = async () => {
    const records = students.map(s => ({
      studentId: s.student_id,
      full_name: s.full_name,
      reg_no: s.reg_no,
      status: attendance[s.student_id] === 'present' ? 'present' : '',
      marked_via: markedViaMap[s.student_id] || 'manual'
    }));
    try {
      await api.post('/attendance/bulk', {
        classId: selectedClass,
        date,
        records
      });
      toast.success('Attendance records saved successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to save attendance');
    }
  };

  const handleQrScan = useCallback(async (qrText) => {
    if (!selectedClass) {
      toast.error('Please select a class first');
      return;
    }
    try {
      const res = await api.post('/attendance/qr-scan', {
        classId: selectedClass,
        date,
        qrText,
        status: 'present',
        markedBy: user?.full_name || 'Staff'
      });

      const data = res.data;
      const scannedAt = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      if (data.success) {
        const sid = data.enrollment?.student_id ?? data.attendance?.student_id;
        if (sid !== undefined) {
          setAttendance(prev => ({ ...prev, [sid]: 'present' }));
          setMarkedViaMap(prev => ({ ...prev, [sid]: 'qr' }));
          setMarkedAtMap(prev => ({ ...prev, [sid]: data.attendance?.marked_at || new Date().toISOString() }));
        }

        if (soundEnabled) {
          playScanBeep(data.alreadyMarked ? 'warning' : 'success');
        }

        const resultObj = {
          ok: true,
          alreadyMarked: data.alreadyMarked,
          student: data.student,
          studentId: sid,
          studentName: data.student?.full_name || 'Student',
          regNo: data.student?.reg_no || '',
          feeType: data.feeType || (isPerClass ? 'per_class' : 'monthly'),
          paymentPaidThisMonth: data.paymentPaidThisMonth,
          monthName: data.monthName,
          scannedAt
        };
        setLastScanResult(resultObj);
        setRecentScans(prev => [resultObj, ...prev].slice(0, 8));

        toast.success(
          data.alreadyMarked
            ? `${resultObj.studentName} (${resultObj.regNo}) already marked Present`
            : `Present marked: ${resultObj.studentName} (${resultObj.regNo})`
        );
      } else {
        if (soundEnabled) playScanBeep('error');
        const errObj = {
          ok: false,
          scanStatus: data.scanStatus,
          message: data.message,
          studentName: data.student?.full_name,
          regNo: data.student?.reg_no || data.parsedCode,
          scannedAt
        };
        setLastScanResult(errObj);
        toast.error(data.message || 'Invalid QR card');
      }
    } catch (err) {
      if (soundEnabled) playScanBeep('error');
      toast.error('Failed to process QR scan');
    }
  }, [selectedClass, date, soundEnabled, user, currentClassObj]);

  const openFeeModal = (studentLike) => {
    if (!canCollectPayment) {
      toast.error('Card Markers can only mark daily payments for Per Class (per Day) batches.');
      return;
    }
    const sid = studentLike.student_id ?? studentLike.id;
    const selectedDateObj = new Date(date);
    setFeeModalStudent({
      id: studentLike.id ?? sid,
      student_id: sid,
      reg_no: studentLike.reg_no,
      full_name: studentLike.full_name
    });
    setFeeForm({
      amount: currentClassObj?.fee || '',
      month: !Number.isNaN(selectedDateObj.getTime())
        ? selectedDateObj.toLocaleString('en-US', { month: 'long' })
        : new Date().toLocaleString('en-US', { month: 'long' }),
      year: !Number.isNaN(selectedDateObj.getTime())
        ? selectedDateObj.getFullYear()
        : new Date().getFullYear(),
      paymentMethod: 'cash',
      notes: isPerClass ? `Daily class fee (${date})` : ''
    });
  };

  const handleCollectFee = async (e) => {
    e.preventDefault();
    if (!feeModalStudent || !selectedClass || !canCollectPayment) return;
    setCollectingFee(true);
    try {
      const res = await api.post('/payments', {
        studentId: feeModalStudent.id,
        regNo: feeModalStudent.reg_no,
        studentName: feeModalStudent.full_name,
        classId: selectedClass,
        className: currentClassObj?.class_name || '',
        feeType: currentClassObj?.fee_type || 'monthly',
        amount: Number(feeForm.amount || currentClassObj?.fee || 0),
        month: feeForm.month,
        year: Number(feeForm.year),
        paymentMethod: feeForm.paymentMethod,
        notes: feeForm.notes,
        markPresent: true,
        attendanceDate: date,
        markedVia: 'payment'
      });

      const receiptNo = res.data?.receiptNo;

      // Update attendance & fee paid UI immediately
      setAttendance(prev => ({ ...prev, [feeModalStudent.student_id]: 'present' }));
      setMarkedViaMap(prev => ({ ...prev, [feeModalStudent.student_id]: prev[feeModalStudent.student_id] || 'payment' }));
      setPaidStudentMap(prev => ({
        ...prev,
        [String(feeModalStudent.student_id)]: true,
        [String(feeModalStudent.id)]: true,
        [String(feeModalStudent.reg_no || '').toUpperCase()]: true
      }));

      if (lastScanResult && String(lastScanResult.regNo).toUpperCase() === String(feeModalStudent.reg_no).toUpperCase()) {
        setLastScanResult(prev => ({
          ...prev,
          paymentPaidThisMonth: true
        }));
      }

      toast.success(`Fee paid (${receiptNo}) & Present updated!`);
      setFeeModalStudent(null);
    } catch {
      toast.error('Failed to record fee payment');
    } finally {
      setCollectingFee(false);
    }
  };

  const filteredStudents = search.trim()
    ? students.filter(s =>
        (s.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (s.reg_no || '').toLowerCase().includes(search.toLowerCase())
      )
    : students;

  const presentCount = students.filter(s => attendance[s.student_id] === 'present').length;
  const pendingScanCount = Math.max(0, students.length - presentCount);
  const currentMonthLabel = new Date().toLocaleString('en-US', { month: 'long' });

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="QR Card Marking & Fee Desk"
        subtitle="Scan student QR cards to mark Present and collect monthly class fees."
        icon={QrCode}
        badge={isCardMarker ? 'Card Marker Desk' : 'Teacher Roster'}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input text-xs py-2 w-auto min-w-[160px] rounded-xl font-bold"
            >
              {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input text-xs py-2 w-auto rounded-xl font-medium"
            />
            <button
              type="button"
              onClick={() => setShowScanner(v => !v)}
              className={`${showScanner ? 'btn-secondary' : 'btn-primary'} flex items-center gap-1.5 text-xs py-2 px-3.5`}
            >
              <ScanLine className="w-4 h-4" />
              {showScanner ? 'Hide QR Scanner' : 'Scan QR Card'}
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled(v => !v)}
              className="btn-secondary p-2"
              title={soundEnabled ? 'Mute scan beep' : 'Enable scan beep'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="btn-success flex items-center gap-1.5 text-xs py-2 px-3.5"
            >
              <Save className="w-4 h-4" /> Save
            </button>
          </div>
        }
      >
        {/* Present-Only Summary Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold">
              Present: {presentCount}
            </span>
            <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold">
              Not Marked Yet: {pendingScanCount}
            </span>
            <span className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold">
              Total Enrolled: {students.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Mark All Present
            </button>
          </div>
        </div>
      </PageHeader>

      {/* QR Scanner Panel */}
      {showScanner && (
        <div className="space-y-4">
          <QRScannerPanel
            onScan={handleQrScan}
            disabled={!selectedClass}
          />

          {/* Last Scan Feedback Banner */}
          {lastScanResult && (
            <div className={`p-4 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all ${
              lastScanResult.ok
                ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
            }`}>
              <div className="flex items-start sm:items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  lastScanResult.ok
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}>
                  {lastScanResult.ok ? <UserCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                </div>
                <div>
                  {lastScanResult.ok ? (
                    <>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">
                          {lastScanResult.studentName}
                        </h4>
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-white/80 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          {lastScanResult.regNo}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-600 text-white">
                          PRESENT
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                        {lastScanResult.alreadyMarked ? 'Already marked Present today' : 'Marked Present via QR'} at {lastScanResult.scannedAt}
                      </p>
                    </>
                  ) : (
                    <>
                      <h4 className="text-sm font-black text-rose-800 dark:text-rose-200">
                        Scan Rejected {lastScanResult.regNo ? `(${lastScanResult.regNo})` : ''}
                      </h4>
                      <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                        {lastScanResult.message}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {lastScanResult.ok && (
                <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                  {lastScanResult.paymentPaidThisMonth ? (
                    <span className="px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300/70 dark:border-emerald-700">
                      <CreditCard className="w-3.5 h-3.5" />
                      {isPerClass ? `Daily Fee Paid (${date})` : `${lastScanResult.monthName} Fee Paid`}
                    </span>
                  ) : canCollectPayment ? (
                    <button
                      type="button"
                      onClick={() => openFeeModal({
                        id: lastScanResult.student?.id ?? lastScanResult.studentId,
                        student_id: lastScanResult.studentId,
                        reg_no: lastScanResult.regNo,
                        full_name: lastScanResult.studentName
                      })}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      {isPerClass ? `Mark Daily Fee (Rs. ${Number(currentClassObj?.fee || 0).toLocaleString()} per Day)` : `Collect ${lastScanResult.monthName} Fee`}
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-300/70 dark:border-amber-700">
                      <CreditCard className="w-3.5 h-3.5" />
                      {lastScanResult.monthName} Fee Unpaid (Admin Desk)
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Recent Session QR Scans */}
          {recentScans.length > 0 && (
            <div className="card py-3.5 px-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Recent QR Scans ({recentScans.length})
                </span>
                <button
                  type="button"
                  onClick={() => setRecentScans([])}
                  className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Clear Log
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentScans.map((item, i) => (
                  <div
                    key={`${item.regNo}-${i}`}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-[11px] flex items-center gap-2"
                  >
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{item.regNo}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{item.studentName}</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Present
                    </span>
                    <span className="text-slate-400">{item.scannedAt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Student Roster Card */}
      <div className="card space-y-4">
        {/* Filter bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search student or Reg ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-9 text-xs py-2 rounded-xl"
            />
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {filteredStudents.length} Students on Roll
          </span>
        </div>

        {loading ? (
          <LoadingSpinner text="Retrieving class roster & session attendance..." />
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-400" />
            <p className="text-xs font-semibold">No approved students enrolled in this class batch.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredStudents.map((s, index) => {
              const isPresent = attendance[s.student_id] === 'present';
              const via = markedViaMap[s.student_id];
              const isPaid = Boolean(
                paidStudentMap[String(s.student_id)] ||
                paidStudentMap[String(s.reg_no || '').toUpperCase()]
              );

              return (
                <div
                  key={s.id || s.student_id || index}
                  className="py-3 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 dark:hover:bg-slate-850/40 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                      {s.full_name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/40">
                          {s.reg_no}
                        </span>
                        {via === 'qr' && isPresent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            <QrCode className="w-3 h-3" /> QR Marked
                          </span>
                        )}
                        {isPresent && markedAtMap[s.student_id] && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {new Date(markedAtMap[s.student_id]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isPaid
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}>
                          <CreditCard className="w-3 h-3" />
                          {isPerClass
                            ? (isPaid ? `Paid (${date})` : `Daily Unpaid`)
                            : (isPaid ? `${currentMonthLabel} Paid` : `${currentMonthLabel} Unpaid`)}
                        </span>
                      </div>
                      <p className="font-bold text-xs text-slate-900 dark:text-white mt-1">{s.full_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {!isPaid && canCollectPayment && (
                      <button
                        type="button"
                        onClick={() => openFeeModal(s)}
                        className="px-3 py-1.5 text-xs rounded-xl font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition flex items-center gap-1"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> {isPerClass ? 'Mark Daily Fee' : 'Pay Fee'}
                      </button>
                    )}

                    {isPresent ? (
                      <div className="flex items-center gap-1.5">
                        <span className="px-3.5 py-1.5 text-xs rounded-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm shadow-emerald-600/30 inline-flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" /> Present
                        </span>
                        <button
                          type="button"
                          onClick={() => clearStudentPresent(s)}
                          title="Clear / Undo Present mark"
                          className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-700 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markStudentPresent(s)}
                        className="px-3.5 py-1.5 text-xs rounded-xl font-bold transition flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700"
                      >
                        <Check className="w-3.5 h-3.5" /> Mark Present
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Class Fee Collection Modal */}
      <Modal
        isOpen={!!feeModalStudent}
        onClose={() => setFeeModalStudent(null)}
        title={isPerClass ? 'Mark Daily Class Fee & Present' : 'Collect Class Fee & Mark Present'}
        subtitle={feeModalStudent ? `${feeModalStudent.full_name} (${feeModalStudent.reg_no})` : ''}
        icon={Receipt}
        size="md"
      >
        {feeModalStudent && (
          <form onSubmit={handleCollectFee} className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-900/50">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-slate-900 dark:text-white">{currentClassObj?.class_name}</p>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {isPerClass ? `Per Day • ${date}` : 'Monthly'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isPerClass
                  ? `Recording daily payment (per Day) will automatically mark Present for ${date}.`
                  : `Collecting fee will automatically mark Present for ${date}.`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Amount (Rs.) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={feeForm.amount}
                  onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })}
                  className="input text-xs"
                />
              </div>
              <div>
                <label className="label">Payment Method</label>
                <select
                  value={feeForm.paymentMethod}
                  onChange={(e) => setFeeForm({ ...feeForm, paymentMethod: e.target.value })}
                  className="input text-xs"
                >
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="online">Online</option>
                </select>
              </div>
              <div>
                <label className="label">Month</label>
                <select
                  value={feeForm.month}
                  onChange={(e) => setFeeForm({ ...feeForm, month: e.target.value })}
                  className="input text-xs"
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
                  value={feeForm.year}
                  onChange={(e) => setFeeForm({ ...feeForm, year: e.target.value })}
                  className="input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="label">Remarks (Optional)</label>
              <input
                type="text"
                value={feeForm.notes}
                onChange={(e) => setFeeForm({ ...feeForm, notes: e.target.value })}
                className="input text-xs"
                placeholder="e.g. Paid at entrance desk"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={() => setFeeModalStudent(null)} className="btn-secondary text-xs">
                Cancel
              </button>
              <button type="submit" disabled={collectingFee} className="btn-primary text-xs">
                <Receipt className="w-4 h-4" />
                {collectingFee ? 'Recording...' : 'Confirm Fee Payment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
