import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Lock, Save, User, Phone, Mail, School, BookOpen, ShieldCheck } from 'lucide-react';
import StudentQRCard from '../../components/StudentQRCard';
import { LoadingSpinner } from '../../components/UI';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    api.get('/students/my/profile')
      .then(res => setProfile(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      const res = await api.put('/auth/change-password', { oldPassword, newPassword });
      toast.success(res.data.message || 'Password changed!');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Password update failed');
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading your student profile..." />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Digital QR Pass */}
      {profile && (
        <StudentQRCard
          regNo={profile.reg_no}
          qrCode={profile.qr_code}
          fullName={profile.full_name}
          grade={profile.grade}
          school={profile.school}
          status={profile.status}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Details Card */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">Personal Information</h2>
              <p className="text-xs text-slate-400">Your registered institute student details</p>
            </div>
          </div>

          {profile ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Registration ID</span>
                <span className="font-mono font-black text-sm text-indigo-600 dark:text-indigo-400">{profile.reg_no}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Full Name</span>
                <span className="font-bold text-slate-900 dark:text-white">{profile.full_name}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Grade / Exam</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> {profile.grade || 'N/A'}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">School</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <School className="w-3.5 h-3.5 text-indigo-500" /> {profile.school || 'N/A'}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Student Phone</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-500" /> {profile.phone || 'N/A'}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Email</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {profile.email || 'N/A'}
                </span>
              </div>
              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Parent / Guardian</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                  {profile.parent_name || 'N/A'} {profile.parent_phone ? `(${profile.parent_phone})` : ''}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Profile details could not be loaded.</p>
          )}
        </div>

        {/* Change Password Card */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">Security</h2>
              <p className="text-xs text-slate-400">Update your portal password</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="input rounded-2xl"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input rounded-2xl"
                placeholder="Minimum 6 characters"
              />
            </div>
            <button
              type="submit"
              disabled={savingPw}
              className="btn-primary w-full py-2.5 rounded-2xl text-xs"
            >
              <Save className="w-4 h-4" /> {savingPw ? 'Saving...' : 'Save New Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
