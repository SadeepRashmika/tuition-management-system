import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import SuperAdminLayout from './layouts/SuperAdminLayout';
import OwnerLayout from './layouts/OwnerLayout';
import TeacherLayout from './layouts/TeacherLayout';
import StudentLayout from './layouts/StudentLayout';
import CardMarkerLayout from './layouts/CardMarkerLayout';

// SuperAdmin
import SADashboard from './pages/superadmin/Dashboard';
import SAStudents from './pages/superadmin/Students';
import SATeachers from './pages/superadmin/Teachers';
import SACardMarkers from './pages/superadmin/CardMarkers';
import SAClasses from './pages/superadmin/Classes';
import SAPayments from './pages/superadmin/Payments';
import SAReports from './pages/superadmin/Reports';
import SAUsers from './pages/superadmin/Users';
import SAAnnouncements from './pages/superadmin/Announcements';

// Owner
import OwnerDashboard from './pages/owner/Dashboard';
import OwnerStudents from './pages/owner/Students';
import OwnerTeachers from './pages/owner/Teachers';
import OwnerCardMarkers from './pages/owner/CardMarkers';
import OwnerClasses from './pages/owner/Classes';
import OwnerPayments from './pages/owner/Payments';
import OwnerReports from './pages/owner/Reports';
import OwnerAnnouncements from './pages/owner/Announcements';
import OwnerAdvertisements from './pages/owner/Advertisements';
import OwnerReviews from './pages/owner/Reviews';
import HomePage from './pages/public/HomePage';

// Teacher
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherClasses from './pages/teacher/Classes';
import TeacherStudents from './pages/teacher/Students';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherMaterials from './pages/teacher/Materials';
import TeacherAssignments from './pages/teacher/Assignments';
import TeacherExams from './pages/teacher/Exams';
import TeacherQnA from './pages/teacher/QnA';
import TeacherAnnouncements from './pages/teacher/Announcements';
import TeacherWorkPlans from './pages/teacher/WorkPlans';
import TeacherProfile from './pages/teacher/Profile';

// Student
import StudentDashboard from './pages/student/Dashboard';
import StudentClasses from './pages/student/Classes';
import StudentAttendance from './pages/student/Attendance';
import StudentMaterials from './pages/student/Materials';
import StudentAssignments from './pages/student/Assignments';
import StudentExams from './pages/student/Exams';
import StudentQnA from './pages/student/QnA';
import StudentPayments from './pages/student/Payments';
import StudentProfile from './pages/student/Profile';
import StudentAnnouncements from './pages/student/Announcements';

// CardMarker
import CMDashboard from './pages/cardmarker/Dashboard';
import CMAttendance from './pages/cardmarker/Attendance';
import CMReports from './pages/cardmarker/Reports';

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  const map = { super_admin: '/superadmin', owner: '/owner', teacher: '/teacher', student: '/student', card_marker: '/cardmarker' };
  return <Navigate to={map[user.role] || '/login'} />;
}

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ duration: 3000, style: { borderRadius: '10px', background: '#333', color: '#fff' } }} />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={
          <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center bg-slate-50 dark:bg-slate-900">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4 text-2xl font-black">
              403
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Access Restricted</h2>
            <p className="text-sm text-slate-500 max-w-sm mb-6">
              You do not have permission to view this specific page with your current role.
            </p>
            <RoleRedirect />
          </div>
        } />

        <Route path="/superadmin" element={<ProtectedRoute roles={['super_admin']}><SuperAdminLayout /></ProtectedRoute>}>
          <Route index element={<SADashboard />} />
          <Route path="reviews" element={<OwnerReviews />} />
          <Route path="students" element={<SAStudents />} />
          <Route path="teachers" element={<SATeachers />} />
          <Route path="cardmarkers" element={<SACardMarkers />} />
          <Route path="classes" element={<SAClasses />} />
          <Route path="payments" element={<SAPayments />} />
          <Route path="reports" element={<SAReports />} />
          <Route path="users" element={<SAUsers />} />
          <Route path="announcements" element={<SAAnnouncements />} />
        </Route>

        <Route path="/owner" element={<ProtectedRoute roles={['owner']}><OwnerLayout /></ProtectedRoute>}>
          <Route index element={<OwnerDashboard />} />
          <Route path="advertisements" element={<OwnerAdvertisements />} />
          <Route path="reviews" element={<OwnerReviews />} />
          <Route path="students" element={<OwnerStudents />} />
          <Route path="teachers" element={<OwnerTeachers />} />
          <Route path="cardmarkers" element={<OwnerCardMarkers />} />
          <Route path="classes" element={<OwnerClasses />} />
          <Route path="payments" element={<OwnerPayments />} />
          <Route path="reports" element={<OwnerReports />} />
          <Route path="announcements" element={<OwnerAnnouncements />} />
        </Route>

        <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><TeacherLayout /></ProtectedRoute>}>
          <Route index element={<TeacherDashboard />} />
          <Route path="classes" element={<TeacherClasses />} />
          <Route path="students" element={<TeacherStudents />} />
          <Route path="attendance" element={<TeacherAttendance />} />
          <Route path="materials" element={<TeacherMaterials />} />
          <Route path="assignments" element={<TeacherAssignments />} />
          <Route path="exams" element={<TeacherExams />} />
          <Route path="qna" element={<TeacherQnA />} />
          <Route path="announcements" element={<TeacherAnnouncements />} />
          <Route path="workplans" element={<TeacherWorkPlans />} />
          <Route path="profile" element={<TeacherProfile />} />
        </Route>

        <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>}>
          <Route index element={<StudentDashboard />} />
          <Route path="classes" element={<StudentClasses />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="materials" element={<StudentMaterials />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="exams" element={<StudentExams />} />
          <Route path="qna" element={<StudentQnA />} />
          <Route path="payments" element={<StudentPayments />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="announcements" element={<StudentAnnouncements />} />
        </Route>

        <Route path="/cardmarker" element={<ProtectedRoute roles={['card_marker']}><CardMarkerLayout /></ProtectedRoute>}>
          <Route index element={<CMDashboard />} />
          <Route path="attendance" element={<CMAttendance />} />
          <Route path="reports" element={<CMReports />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
