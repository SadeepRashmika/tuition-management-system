import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Lock, Save } from 'lucide-react';
import StudentQRCard from '../../components/StudentQRCard';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    api.get('/students/my/profile')
      .then(res => setProfile(res.data.data))
      .catch(console.error);
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/change-password', { oldPassword, newPassword });
      toast.success(res.data.message || 'Password changed!');
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Student Profile</h3>
        {profile && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400 text-xs block">Registration Number</span>
              <span className="font-semibold text-primary-600">{profile.reg_no}</span>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Full Name</span>
              <span className="font-semibold">{profile.full_name}</span>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Grade / School</span>
              <span>{profile.grade} ({profile.school})</span>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Contact Phone</span>
              <span>{profile.phone || 'N/A'}</span>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Parent Info</span>
              <span>{profile.parent_name} ({profile.parent_phone})</span>
            </div>
            <div>
              <span className="text-gray-400 text-xs block">Email</span>
              <span>{profile.email || 'N/A'}</span>
            </div>
          </div>
        )}
      </div>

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

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-primary-600" /> Change Account Password
        </h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" required value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input" />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> Save New Password
          </button>
        </form>
      </div>
    </div>
  );
}
