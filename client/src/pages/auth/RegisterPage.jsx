import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import StudentQRCard from '../../components/StudentQRCard';
import { buildStudentQrCode } from '../../utils/qrHelper';
import toast from 'react-hot-toast';
import { 
  GraduationCap, 
  CheckCircle2, 
  ArrowLeft, 
  Home, 
  Sun, 
  Moon, 
  Sparkles, 
  User, 
  Mail, 
  Phone, 
  School, 
  BookOpen, 
  Calendar 
} from 'lucide-react';

export default function RegisterPage() {
  const { theme, updateTheme } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    gender: 'Male',
    email: '',
    phone: '',
    address: '',
    school: '',
    grade: '',
    parentName: '',
    parentPhone: ''
  });
  const [loading, setLoading] = useState(false);
  const [registeredStudent, setRegisteredStudent] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      full_name: formData.fullName,
      dob: formData.dob,
      gender: formData.gender,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      school: formData.school,
      grade: formData.grade,
      parent_name: formData.parentName,
      parent_phone: formData.parentPhone
    };

    try {
      const res = await api.post('/auth/register', payload);
      const finalRegNo = res.data?.reg_no || res.data?.regNo;
      const finalQrCode = res.data?.qr_code || buildStudentQrCode(finalRegNo);

      setRegisteredStudent({
        reg_no: finalRegNo,
        qr_code: finalQrCode,
        full_name: formData.fullName,
        grade: formData.grade,
        school: formData.school
      });
      toast.success('Registration submitted to Firebase & QR Card generated!');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (registeredStudent) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4 bg-[#f1f5f9] dark:bg-[#060913] bg-digital-grid overflow-hidden">
        <div className="absolute top-10 left-10 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-lg w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl p-6 sm:p-8 text-center border border-slate-200/90 dark:border-slate-800 overflow-hidden space-y-5">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500 absolute top-0 left-0" />
          
          <div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1.5 tracking-tight">
              Registration Submitted!
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Your admission is currently <span className="font-bold text-amber-600 dark:text-amber-400">PENDING APPROVAL</span> by institute administration, and your QR Card has been auto-generated.
            </p>
          </div>
          
          <StudentQRCard
            regNo={registeredStudent.reg_no}
            qrCode={registeredStudent.qr_code}
            fullName={registeredStudent.full_name}
            grade={registeredStudent.grade}
            school={registeredStudent.school}
            status="pending"
          />
          
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Download or screenshot this QR Card. Once approved and enrolled in a class, your Card Marker or Teacher can scan it to mark your attendance.
          </p>
          
          <Link to="/login" className="btn-primary w-full py-3 text-xs font-bold shadow-lg shadow-indigo-600/25">
            Back to Portal Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#f1f5f9] dark:bg-[#060913] bg-digital-grid overflow-hidden">
      {/* Dynamic Glowing Ambient Aurora Orbs */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-indigo-500/20 dark:bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-violet-500/20 dark:bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl w-full bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-10 overflow-hidden">
        {/* Top Accent Gradient Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 animate-gradient" />

        {/* Top Navigation Row */}
        <div className="flex items-center justify-between pb-5 mb-5 border-b border-slate-100 dark:border-slate-800">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition group py-1 px-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Home</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
            <Link
              to="/login"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 rounded-xl border border-indigo-200/60 dark:border-indigo-900/50"
            >
              Portal Login →
            </Link>
          </div>
        </div>

        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white mb-2.5 shadow-lg shadow-indigo-600/30">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Student Online Admission
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Register your profile to access tuition classes, lecture notes, and digital cards
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="label">Full Name with Initials *</label>
              <input 
                type="text" 
                name="fullName" 
                value={formData.fullName} 
                onChange={handleChange} 
                required 
                className="input text-xs" 
                placeholder="e.g. Kasun Nuwan Perera" 
              />
            </div>

            <div>
              <label className="label">Date of Birth</label>
              <input 
                type="date" 
                name="dob" 
                value={formData.dob} 
                onChange={handleChange} 
                className="input text-xs" 
              />
            </div>

            <div>
              <label className="label">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="input text-xs">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="label">Student Contact Phone *</label>
              <input 
                type="tel" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
                required
                className="input text-xs" 
                placeholder="077 123 4567" 
              />
            </div>

            <div>
              <label className="label">Email Address</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                className="input text-xs" 
                placeholder="student@gmail.com" 
              />
            </div>

            <div>
              <label className="label">Current School</label>
              <input 
                type="text" 
                name="school" 
                value={formData.school} 
                onChange={handleChange} 
                className="input text-xs" 
                placeholder="e.g. Ananda College / Royal College" 
              />
            </div>

            <div>
              <label className="label">Target Grade / Exam Year</label>
              <input 
                type="text" 
                name="grade" 
                value={formData.grade} 
                onChange={handleChange} 
                className="input text-xs" 
                placeholder="e.g. 2026 A/L Combined Maths" 
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label">Residential Address</label>
              <input 
                type="text" 
                name="address" 
                value={formData.address} 
                onChange={handleChange} 
                className="input text-xs" 
                placeholder="Street address, City" 
              />
            </div>

            <div>
              <label className="label">Parent / Guardian Name *</label>
              <input 
                type="text" 
                name="parentName" 
                value={formData.parentName} 
                onChange={handleChange} 
                required
                className="input text-xs" 
                placeholder="Guardian Full Name" 
              />
            </div>

            <div>
              <label className="label">Parent / Guardian Phone *</label>
              <input 
                type="tel" 
                name="parentPhone" 
                value={formData.parentPhone} 
                onChange={handleChange} 
                required
                className="input text-xs" 
                placeholder="071 987 6543" 
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <Link to="/login" className="text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
              Already have an ID? Sign in here
            </Link>
            <button 
              type="submit" 
              disabled={loading} 
              className="btn-primary py-2.5 px-6 text-xs font-bold w-full sm:w-auto shadow-md shadow-indigo-600/25"
            >
              {loading ? 'Submitting Application...' : 'Submit Online Admission'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
