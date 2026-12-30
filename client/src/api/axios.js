/**
 * TuitionPro Cloud Firestore API Adapter
 * Routes all React page requests directly to Firebase Firestore & Firebase Auth.
 */

import { auth } from '../firebase/config';
import {
  getUsers,
  toggleUserStatus,
  resetUserPassword,
  changeUserPassword,
  registerStudentPending,
  getStudents,
  getStudentById,
  getMyStudentProfile,
  approveStudent,
  rejectStudent,
  deleteStudentRecord,
  getTeachers,
  getMyTeacherProfile,
  createTeacher,
  deleteTeacher,
  getCardMarkers,
  createCardMarker,
  deleteCardMarker,
  getClasses,
  createClass,
  updateClass,
  deleteClass,
  requestEnrollment,
  directEnrollStudentByTeacher,
  getEnrollmentsByClass,
  getMyEnrollments,
  updateEnrollmentStatus,
  markAttendanceBulk,
  scanQrAttendance,
  getAttendanceByClassAndDate,
  getAttendanceByStudent,
  recordPayment,
  getPayments,
  getPaymentsByStudent,
  uploadLectureMaterial,
  getMaterials,
  getMaterialsByClass,
  updateMaterial,
  deleteMaterial,
  getWorkPlansByClass,
  createWorkPlan,
  deleteWorkPlan,
  getQuestionsByClass,
  postQuestion,
  postAnswer,
  markBestAnswer,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearAllNotifications,
  getHomepageAds,
  createHomepageAd,
  updateHomepageAd,
  deleteHomepageAd,
  getReviews,
  submitReview,
  updateReviewStatus,
  deleteReview,
  getDashboardStats,
  getFinancialReport,
  getAttendanceSummaryReport
} from '../services/firebaseService';

function getCurrentSessionUser() {
  try {
    const raw = localStorage.getItem('tuitionpro_current_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function ensureAuthInitialized() {
  if (typeof auth.authStateReady === 'function') {
    await auth.authStateReady();
  }
}

const api = {
  get: async (url) => {
    await ensureAuthInitialized();
    const currentUser = getCurrentSessionUser();
    const cleanUrl = url.split('?')[0];

    // Notifications
    if (cleanUrl === '/notifications') {
      const list = await getNotifications();
      return { data: { data: list } };
    }
    if (cleanUrl === '/notifications/unread-count') {
      const list = await getNotifications();
      const count = list.filter(n => n.unread).length;
      return { data: { count } };
    }

    // Homepage Advertisements
    if (cleanUrl === '/homepage-ads') {
      const list = await getHomepageAds(true);
      return { data: { data: list } };
    }
    if (cleanUrl === '/homepage-ads/all') {
      const list = await getHomepageAds(false);
      return { data: { data: list } };
    }

    // Student Reviews & Testimonials
    if (cleanUrl === '/reviews') {
      const approved = await getReviews(true);
      return { data: { data: approved } };
    }
    if (cleanUrl === '/reviews/all') {
      const all = await getReviews(false);
      return { data: { data: all } };
    }

    // Profiles & Users
    if (cleanUrl === '/students/my/profile') {
      const profile = await getMyStudentProfile(currentUser);
      return { data: { data: profile } };
    }
    if (cleanUrl === '/teachers/my/profile') {
      const profile = await getMyTeacherProfile(currentUser);
      return { data: { data: profile } };
    }
    if (cleanUrl === '/users') {
      const users = await getUsers();
      return { data: { data: users } };
    }

    // Students
    if (cleanUrl === '/students') {
      const params = new URLSearchParams(url.split('?')[1] || '');
      const status = params.get('status') || null;
      const list = await getStudents(status);
      return { data: { data: list, total: list.length } };
    }
    if (cleanUrl.startsWith('/students/')) {
      const id = cleanUrl.split('/')[2];
      const s = await getStudentById(id);
      return { data: { data: s } };
    }

    // Teachers & Card Markers
    if (cleanUrl === '/teachers') {
      const list = await getTeachers();
      return { data: { data: list } };
    }
    if (cleanUrl === '/card-markers') {
      const list = await getCardMarkers();
      return { data: { data: list } };
    }

    // Classes & Enrollments
    if (cleanUrl === '/classes') {
      const list = await getClasses();
      return { data: { data: list } };
    }
    if (cleanUrl === '/classes/my') {
      const list = await getClasses(currentUser);
      return { data: { data: list } };
    }
    if (cleanUrl === '/enrollments/my') {
      const list = await getMyEnrollments(currentUser);
      return { data: { data: list } };
    }
    if (cleanUrl === '/enrollments/pending-all') {
      const list = await getMyEnrollments(currentUser);
      return { data: { data: list.filter(e => e.status === 'pending') } };
    }
    if (cleanUrl.startsWith('/enrollments/class/')) {
      const classId = cleanUrl.split('/')[3];
      const list = await getEnrollmentsByClass(classId);
      return { data: { data: list } };
    }

    // Materials
    if (cleanUrl === '/materials') {
      const list = await getMaterials();
      return { data: { data: list } };
    }
    if (cleanUrl.startsWith('/materials/class/')) {
      const classId = cleanUrl.split('/')[3];
      const list = await getMaterialsByClass(classId);
      return { data: { data: list } };
    }

    // Attendance
    if (cleanUrl.includes('/attendance/class/')) {
      const parts = cleanUrl.split('/');
      const classIdx = parts.indexOf('class');
      const dateIdx = parts.indexOf('date');
      const classId = classIdx >= 0 ? parts[classIdx + 1] : '';
      const date = dateIdx >= 0 ? parts[dateIdx + 1] : '';
      const list = await getAttendanceByClassAndDate(classId, date);
      return { data: { data: list } };
    }
    if (cleanUrl.startsWith('/attendance/student/')) {
      const studentId = cleanUrl.split('/')[3];
      const res = await getAttendanceByStudent(studentId);
      return { data: res };
    }

    // Payments
    if (cleanUrl === '/payments') {
      const list = await getPayments();
      return { data: { data: list } };
    }
    if (cleanUrl.startsWith('/payments/student/')) {
      const studentId = cleanUrl.split('/')[3];
      const list = await getPaymentsByStudent(studentId);
      return { data: { data: list } };
    }

    // QnA, Announcements, Work Plans
    if (cleanUrl.startsWith('/qna/class/')) {
      const classId = cleanUrl.split('/')[3];
      const list = await getQuestionsByClass(classId);
      return { data: { data: list } };
    }
    if (cleanUrl === '/announcements') {
      const list = await getAnnouncements(currentUser);
      return { data: { data: list } };
    }
    if (cleanUrl.startsWith('/work-plans/class/')) {
      const classId = cleanUrl.split('/')[3];
      const list = await getWorkPlansByClass(classId);
      return { data: { data: list } };
    }

    // Reports / Dashboard Stats
    if (cleanUrl === '/reports/dashboard/stats') {
      const stats = await getDashboardStats();
      return { data: { data: stats } };
    }
    if (cleanUrl === '/reports/financial') {
      const report = await getFinancialReport();
      return { data: { data: report } };
    }
    if (cleanUrl === '/reports/attendance/summary') {
      const summary = await getAttendanceSummaryReport();
      return { data: { data: summary } };
    }

    return { data: { data: [] } };
  },

  post: async (url, payload) => {
    await ensureAuthInitialized();
    const currentUser = getCurrentSessionUser();

    if (url === '/auth/register') {
      const res = await registerStudentPending(payload);
      return {
        data: {
          success: true,
          message: 'Registration submitted!',
          regNo: res.reg_no,
          reg_no: res.reg_no,
          qr_code: res.qr_code
        }
      };
    }

    if (url === '/teachers') {
      const res = await createTeacher(payload);
      return {
        data: {
          success: true,
          message: 'Teacher created in Firebase!',
          ...res
        }
      };
    }

    if (url === '/card-markers') {
      const res = await createCardMarker(payload);
      return {
        data: {
          success: true,
          message: 'Card Marker created in Firebase!',
          ...res
        }
      };
    }

    if (url === '/classes') {
      const res = await createClass(payload, currentUser);
      return {
        data: {
          success: true,
          message: 'Class created!',
          classNo: res.class_no
        }
      };
    }

    if (url === '/enrollments/direct') {
      const res = await directEnrollStudentByTeacher(payload, currentUser);
      return { data: res };
    }

    if (url === '/enrollments') {
      const res = await requestEnrollment(payload.classId || payload.class_id, currentUser);
      return { data: { success: true, message: res.message } };
    }

    if (url === '/materials') {
      const classId = payload.get ? payload.get('classId') : (payload.classId || payload.class_id);
      const title = payload.get ? payload.get('title') : payload.title;
      const description = payload.get ? payload.get('description') : payload.description;
      const file = payload.get ? payload.get('file') : payload.file;
      const fileName = payload.get ? payload.get('fileName') : payload.fileName;
      const fileUrl = payload.get ? payload.get('fileUrl') : payload.fileUrl;
      await uploadLectureMaterial(
        classId,
        title,
        description,
        { file, fileName, fileUrl },
        currentUser?.full_name || 'Teacher'
      );
      return { data: { success: true, message: 'Material uploaded and students notified!' } };
    }

    if (url === '/attendance/bulk') {
      await markAttendanceBulk(payload.classId, payload.date, payload.records || [], currentUser);
      return { data: { success: true, message: 'Attendance saved!' } };
    }

    if (url === '/attendance/qr-scan') {
      const res = await scanQrAttendance(payload, currentUser);
      return { data: res };
    }

    if (url === '/payments') {
      const res = await recordPayment(payload, currentUser);
      return { data: { success: true, message: 'Payment recorded!', ...res } };
    }

    if (url === '/qna') {
      await postQuestion(payload.classId, payload.title, payload.body, currentUser);
      return { data: { success: true, message: 'Question posted!' } };
    }

    if (url.includes('/answers')) {
      const questionId = url.split('/')[2];
      await postAnswer(questionId, payload.answer, currentUser);
      return { data: { success: true, message: 'Answer posted!' } };
    }

    if (url === '/announcements') {
      if (!['super_admin', 'owner', 'teacher'].includes(currentUser?.role)) {
        throw new Error('Only administrators or teachers can publish announcements.');
      }
      await createAnnouncement(payload, currentUser);
      return { data: { success: true, message: 'Announcement created!' } };
    }

    if (url === '/work-plans') {
      await createWorkPlan(payload);
      return { data: { success: true, message: 'Work plan created!' } };
    }

    if (url === '/homepage-ads') {
      const newAd = await createHomepageAd(payload);
      return { data: { success: true, message: 'Ad created successfully', data: newAd } };
    }

    if (url === '/reviews') {
      const newRev = await submitReview(payload);
      return { data: { success: true, message: 'Review submitted for owner approval!', data: newRev } };
    }

    return { data: { success: true, message: 'Action completed' } };
  },

  put: async (url, payload) => {
    await ensureAuthInitialized();

    if (url.startsWith('/homepage-ads/')) {
      const id = url.split('/')[2];
      await updateHomepageAd(id, payload);
      return { data: { success: true, message: 'Ad updated successfully' } };
    }

    if (url.includes('/reviews/') && url.includes('/approve')) {
      const id = url.split('/')[2];
      await updateReviewStatus(id, 'approved');
      return { data: { success: true, message: 'Review approved and published to homepage!' } };
    }
    if (url.includes('/reviews/') && url.includes('/reject')) {
      const id = url.split('/')[2];
      await updateReviewStatus(id, 'rejected');
      return { data: { success: true, message: 'Review rejected' } };
    }
    if (url.includes('/reviews/') && url.includes('/unpublish')) {
      const id = url.split('/')[2];
      await updateReviewStatus(id, 'pending');
      return { data: { success: true, message: 'Review moved to pending' } };
    }

    if (url.startsWith('/notifications/') && url.endsWith('/read')) {
      const id = url.split('/')[2];
      await markNotificationRead(id);
      return { data: { success: true, message: 'Notification marked read' } };
    }
    if (url === '/notifications/read-all') {
      await markAllNotificationsRead();
      return { data: { success: true, message: 'All marked read' } };
    }

    if (url.startsWith('/classes/')) {
      const id = url.split('/')[2];
      await updateClass(id, payload);
      return { data: { success: true, message: 'Class updated successfully!' } };
    }

    if (url.startsWith('/materials/')) {
      const id = url.split('/')[2];
      await updateMaterial(id, payload);
      return { data: { success: true, message: 'Material updated successfully!' } };
    }

    if (url.includes('/enrollments/') && url.includes('/approve')) {
      const id = url.split('/')[2];
      await updateEnrollmentStatus(id, 'approved');
      return { data: { success: true, message: 'Student enrollment approved!' } };
    }
    if (url.includes('/enrollments/') && url.includes('/reject')) {
      const id = url.split('/')[2];
      await updateEnrollmentStatus(id, 'rejected');
      return { data: { success: true, message: 'Enrollment rejected' } };
    }

    if (url.includes('/students/') && url.includes('/approve')) {
      const id = url.split('/')[2];
      const res = await approveStudent(id);
      return { data: { success: true, message: `Approved! Login ID: ${res.username} (Password: ${res.defaultPassword})` } };
    }
    if (url.includes('/students/') && url.includes('/reject')) {
      const id = url.split('/')[2];
      await rejectStudent(id);
      return { data: { success: true, message: 'Rejected' } };
    }

    if (url.includes('/qna/answers/') && url.includes('/best')) {
      const answerId = url.split('/')[3];
      await markBestAnswer(answerId);
      return { data: { success: true, message: 'Marked as best answer!' } };
    }

    if (url.includes('/reset-password')) {
      const id = url.split('/')[2];
      const res = await resetUserPassword(id);
      return { data: { success: true, message: res.message } };
    }

    if (url.includes('/toggle-status')) {
      const id = url.split('/')[2];
      const nextActive = await toggleUserStatus(id);
      return { data: { success: true, message: `Account ${nextActive ? 'activated' : 'deactivated'}` } };
    }

    if (url === '/auth/change-password') {
      await changeUserPassword(payload.newPassword);
      return { data: { success: true, message: 'Password changed successfully!' } };
    }

    return { data: { success: true, message: 'Updated' } };
  },

  delete: async (url) => {
    await ensureAuthInitialized();

    if (url.startsWith('/homepage-ads/')) {
      await deleteHomepageAd(url.split('/')[2]);
      return { data: { success: true, message: 'Ad deleted successfully' } };
    }

    if (url.startsWith('/reviews/')) {
      await deleteReview(url.split('/')[2]);
      return { data: { success: true, message: 'Review deleted successfully' } };
    }

    if (url === '/notifications/clear-all' || url === '/notifications') {
      await clearAllNotifications();
      return { data: { success: true, message: 'All notifications cleared' } };
    }
    if (url.startsWith('/notifications/')) {
      await deleteNotification(url.split('/')[2]);
      return { data: { success: true, message: 'Notification removed' } };
    }

    if (url.startsWith('/classes/')) {
      await deleteClass(url.split('/')[2]);
      return { data: { success: true, message: 'Class deleted successfully' } };
    }

    if (url.startsWith('/teachers/')) {
      await deleteTeacher(url.split('/')[2]);
      return { data: { success: true, message: 'Teacher deleted successfully' } };
    }

    if (url.startsWith('/card-markers/')) {
      await deleteCardMarker(url.split('/')[2]);
      return { data: { success: true, message: 'Card Marker deleted successfully' } };
    }

    if (url.startsWith('/students/')) {
      await deleteStudentRecord(url.split('/')[2]);
      return { data: { success: true, message: 'Student deleted successfully' } };
    }

    if (url.startsWith('/materials/')) {
      await deleteMaterial(url.split('/')[2]);
      return { data: { success: true, message: 'Material deleted successfully' } };
    }

    if (url.startsWith('/announcements/')) {
      const currentUser = getCurrentSessionUser();
      if (!['super_admin', 'owner', 'teacher'].includes(currentUser?.role)) {
        throw new Error('Only administrators or teachers can delete announcements.');
      }
      await deleteAnnouncement(url.split('/')[2]);
      return { data: { success: true, message: 'Announcement deleted successfully' } };
    }

    if (url.startsWith('/work-plans/')) {
      await deleteWorkPlan(url.split('/')[2]);
      return { data: { success: true, message: 'Work plan deleted successfully' } };
    }

    return { data: { success: true, message: 'Deleted successfully' } };
  }
};

export default api;
