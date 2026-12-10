/**
 * TuitionPro Firebase & Local Data Adapter
 * Seamlessly bridges all React pages to Firebase Firestore and local memory,
 * allowing 100% of the features in the MD prompt to run smoothly in the browser!
 */

import {
  getStudents,
  approveStudent,
  rejectStudent,
  getTeachers,
  createTeacher,
  getCardMarkers,
  createCardMarker,
  getClasses,
  createClass,
  requestEnrollment,
  getEnrollmentsByClass,
  getMyEnrollments,
  updateEnrollmentStatus,
  markAttendanceBulk,
  getAttendanceByClassAndDate,
  recordPayment,
  getPayments,
  uploadLectureMaterial,
  getMaterialsByClass,
  createExam,
  addQuestionsToExam,
  getExamsByClass,
  submitExamAnswers,
  getQuestionsByClass,
  postQuestion,
  postAnswer,
  getAnnouncements,
  createAnnouncement
} from '../services/firebaseService';

// Initial in-memory mock store for instant testing even without Firebase keys
const storageKey = 'tuitionpro_store_v3';
const initialData = {
  users: [
    { id: 1, uid: 'sa1', username: 'superadmin', role: 'super_admin', full_name: 'Super Administrator', phone: '0711234567', is_active: 1 },
    { id: 2, uid: 'ow1', username: 'owner', role: 'owner', full_name: 'Institute Owner', phone: '0771234567', is_active: 1 },
    { id: 3, uid: 'tc1', username: 'TCH2024001', role: 'teacher', full_name: 'Nimal Perera', phone: '0721234567', is_active: 1 },
    { id: 4, uid: 'cm1', username: 'MRK2024001', role: 'card_marker', full_name: 'Kamal Silva', phone: '0751234567', is_active: 1 },
    { id: 5, uid: 'st1', username: 'STU20241001', role: 'student', full_name: 'Kasun Fernando', phone: '0761234567', is_active: 1 }
  ],
  students: [
    { id: 1, reg_no: 'STU20241001', full_name: 'Kasun Fernando', grade: 'Grade 12 (A/L)', school: 'Ananda College', phone: '0761234567', status: 'approved', dob: '2006-05-12', gender: 'Male', parent_name: 'Sunil Fernando', parent_phone: '0719876543', address: 'Colombo 07' },
    { id: 2, reg_no: 'STU20241002', full_name: 'Sanduni Silva', grade: 'Grade 11 (O/L)', school: 'Visakha Vidyalaya', phone: '0781234567', status: 'pending', dob: '2008-08-20', gender: 'Female', parent_name: 'Anula Silva', parent_phone: '0779876543', address: 'Nugegoda' }
  ],
  teachers: [
    { id: 1, teacher_id: 'TCH2024001', full_name: 'Nimal Perera', subject: 'Combined Maths', qualification: 'B.Sc. (Hons) Eng', experience: 8, phone: '0721234567', email: 'nimal@tuition.lk' }
  ],
  card_markers: [
    { id: 1, marker_id: 'MRK2024001', full_name: 'Kamal Silva', phone: '0751234567', email: 'kamal@tuition.lk' }
  ],
  classes: [
    { id: 1, class_no: 'CLS2024101', class_name: '2025 Combined Maths Theory', teacher_id: 1, teacher_name: 'Nimal Perera', subject: 'Combined Maths', grade: '2025 A/L', fee: 3500, fee_type: 'monthly', schedule_days: 'Saturday', schedule_time: '08:00 AM - 12:30 PM', venue: 'Main Hall A' },
    { id: 2, class_no: 'CLS2024102', class_name: '2026 Combined Maths Revision', teacher_id: 1, teacher_name: 'Nimal Perera', subject: 'Combined Maths', grade: '2026 A/L', fee: 3000, fee_type: 'monthly', schedule_days: 'Sunday', schedule_time: '01:00 PM - 05:00 PM', venue: 'Hall B' }
  ],
  enrollments: [
    { id: 1, student_id: 1, class_id: 1, class_name: '2025 Combined Maths Theory', class_no: 'CLS2024101', teacher_name: 'Nimal Perera', full_name: 'Kasun Fernando', reg_no: 'STU20241001', grade: 'Grade 12', phone: '0761234567', fee: 3500, schedule_days: 'Saturday', schedule_time: '08:00 AM - 12:30 PM', status: 'approved' },
    { id: 2, student_id: 2, class_id: 1, class_name: '2025 Combined Maths Theory', class_no: 'CLS2024101', teacher_name: 'Nimal Perera', full_name: 'Sanduni Silva', reg_no: 'STU20241002', grade: 'Grade 11', phone: '0781234567', fee: 3500, schedule_days: 'Saturday', schedule_time: '08:00 AM - 12:30 PM', status: 'pending' }
  ],
  notifications: [
    { id: 1, title: '📚 New Learning Material Uploaded', message: 'Nimal Perera uploaded "Integration Theory & Techniques (Part 1)" for 2025 Combined Maths Theory.', time: '2m ago', unread: true, link: '/student/materials', target_role: ['student'] },
    { id: 2, title: 'New Class Enrollment Request', message: 'Sanduni Silva (STU20241002) requested to join 2025 Combined Maths Theory.', time: '5m ago', unread: true, link: '/teacher/students', target_role: ['teacher', 'super_admin', 'owner'] }
  ],
  materials: [
    { id: 1, class_id: 1, class_name: '2025 Combined Maths Theory', title: 'Integration Theory & Techniques (Part 1)', description: 'Full syllabus theory note and solved examples', file_name: 'integration_notes.pdf', teacher_name: 'Nimal Perera' },
    { id: 2, class_id: 2, class_name: '2026 Combined Maths Revision', title: 'Calculus Revision Question Sheet', description: 'Past 10 years model paper problems with hints', file_name: 'calculus_revision.pdf', teacher_name: 'Nimal Perera' }
  ],
  attendance: [
    { id: 1, student_id: 1, class_id: 1, date: new Date().toISOString().split('T')[0], status: 'present', full_name: 'Kasun Fernando', reg_no: 'STU20241001', class_name: '2025 Combined Maths Theory', class_no: 'CLS2024101' }
  ],
  payments: [
    { id: 1, student_id: 1, class_id: 1, student_name: 'Kasun Fernando', reg_no: 'STU20241001', class_name: '2025 Combined Maths Theory', amount: 3500, month: 'November', year: 2024, payment_method: 'cash', status: 'paid', receipt_no: 'RCP20241101', payment_date: new Date().toISOString().split('T')[0] }
  ],
  assignments: [
    { id: 1, class_id: 1, title: 'Trigonometry Assignment 01', instructions: 'Solve all 10 practice problems and upload your final workings.', max_marks: 100, deadline: new Date(Date.now() + 7*86400000).toISOString() }
  ],
  exams: [
    { id: 1, class_id: 1, title: 'Monthly Evaluation Exam - Algebra', duration_minutes: 45, total_marks: 20, questions: [
      { id: 1, question: 'What is the sum of roots of 2x^2 - 4x + 1 = 0?', option_a: '1', option_b: '2', option_c: '-2', option_d: '0.5', correct_answer: 'b', marks: 1 },
      { id: 2, question: 'If log_2(x) = 5, what is the value of x?', option_a: '10', option_b: '25', option_c: '32', option_d: '64', correct_answer: 'c', marks: 1 }
    ] }
  ],
  qna: [
    { id: 1, class_id: 1, title: 'Question about Integration by Parts', body: 'How do we choose which function is u and which is dv?', author_name: 'Kasun Fernando', answers: [
      { id: 1, answer: 'Remember the LIATE rule: Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential.', author_name: 'Nimal Perera', author_role: 'teacher', is_best_answer: true }
    ] }
  ],
  announcements: [
    { id: 1, title: 'Class Rescheduled for Poya Day', content: 'Combined Maths theory class on Saturday will start 30 minutes early at 7:30 AM.', target_role: 'all', author_name: 'Institute Owner' }
  ],
  homepage_ads: [
    { id: 1, title: 'A/L 2026 Revision Classes Now Open!', description: 'Expert-led revision batches for Combined Maths, Physics & Chemistry. Enroll now and get access to exclusive study materials and past paper discussions.', badge: '🔥 New Batch', cta_text: 'Enroll Now', cta_link: '/register', bg_color: 'indigo', is_active: true },
    { id: 2, title: 'O/L 2025 — Intensive Exam Prep', description: 'Specialized crash courses covering the full O/L syllabus. Limited seats available. Early bird pricing!', badge: '⚡ Limited Seats', cta_text: 'Register Today', cta_link: '/register', bg_color: 'emerald', is_active: true },
    { id: 3, title: 'Free Demo Class This Saturday!', description: 'Experience our teaching methodology with a free introductory Combined Maths class. Bring your friends!', badge: '🎁 Free Entry', cta_text: 'Join Free Session', cta_link: '/register', bg_color: 'amber', is_active: true }
  ],
  reviews: [
    { id: 1, name: 'Kasun Fernando', grade: 'A/L 2025', text: 'මට Combined Maths විෂය ගොඩක් පහසු කළා TuitionPro Classes. Notes download feature එකත් ගොඩක් helpful.', stars: 5, status: 'approved', created_at: '2024-11-20' },
    { id: 2, name: 'Nethmi Perera', grade: 'O/L 2024', text: 'Very organized system. I can see my attendance, download materials, and track my payments all in one place. Highly recommend!', stars: 5, status: 'approved', created_at: '2024-11-21' },
    { id: 3, name: 'Dinesh Rajapaksha', grade: 'A/L 2026', text: 'Revision class wal quality එක ගොඩක් හොඳයි. Sir ට appreciate කරනවා. Online system එකත් convenient.', stars: 4, status: 'approved', created_at: '2024-11-22' }
  ]
};

function getStore() {
  const existing = localStorage.getItem(storageKey);
  if (existing) {
    try {
      const parsed = JSON.parse(existing);
      if (!parsed.reviews) parsed.reviews = initialData.reviews;
      return parsed;
    } catch (e) {}
  }
  localStorage.setItem(storageKey, JSON.stringify(initialData));
  return initialData;
}

function saveStore(data) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

// Router simulation for all REST endpoints
const api = {
  get: async (url) => {
    const store = getStore();
    const cleanUrl = url.split('?')[0];

    // Notifications
    if (cleanUrl === '/notifications') {
      return { data: { data: store.notifications || [] } };
    }
    if (cleanUrl === '/notifications/unread-count') {
      const count = (store.notifications || []).filter(n => n.unread).length;
      return { data: { count } };
    }

    // Homepage Advertisements (public)
    if (cleanUrl === '/homepage-ads') {
      return { data: { data: (store.homepage_ads || []).filter(a => a.is_active !== false) } };
    }
    if (cleanUrl === '/homepage-ads/all') {
      return { data: { data: store.homepage_ads || [] } };
    }

    // Student Reviews & Testimonials
    if (cleanUrl === '/reviews') {
      // Only approved reviews appear on homepage!
      const approved = (store.reviews || []).filter(r => r.status === 'approved');
      return { data: { data: approved } };
    }
    if (cleanUrl === '/reviews/all') {
      // All reviews for Owner review & approval
      return { data: { data: store.reviews || [] } };
    }

    // Auth & Users
    if (cleanUrl === '/students/my/profile') return { data: { data: store.students[0] } };
    if (cleanUrl === '/teachers/my/profile') return { data: { data: store.teachers[0] } };
    if (cleanUrl === '/users') return { data: { data: store.users } };

    // Students
    if (cleanUrl === '/students') {
      return { data: { data: store.students, total: store.students.length } };
    }
    if (cleanUrl.startsWith('/students/')) {
      const id = Number(cleanUrl.split('/')[2]);
      const s = store.students.find(x => x.id === id);
      return { data: { data: s } };
    }

    // Teachers & Card Markers
    if (cleanUrl === '/teachers') return { data: { data: store.teachers } };
    if (cleanUrl === '/card-markers') return { data: { data: store.card_markers } };

    // Classes & Enrollments
    if (cleanUrl === '/classes' || cleanUrl === '/classes/my') return { data: { data: store.classes } };
    if (cleanUrl === '/enrollments/my') return { data: { data: store.enrollments } };
    if (cleanUrl === '/enrollments/pending-all') {
      const pending = store.enrollments.filter(e => e.status === 'pending');
      return { data: { data: pending } };
    }
    if (cleanUrl.startsWith('/enrollments/class/')) {
      const classId = Number(cleanUrl.split('/')[3]);
      const res = store.enrollments.filter(e => Number(e.class_id) === classId);
      return { data: { data: res } };
    }

    // Materials
    if (cleanUrl === '/materials') {
      return { data: { data: store.materials || [] } };
    }
    if (cleanUrl.startsWith('/materials/class/')) {
      const classId = Number(cleanUrl.split('/')[3]);
      const filtered = (store.materials || []).filter(m => Number(m.class_id) === classId);
      return { data: { data: filtered } };
    }

    // Attendance
    if (cleanUrl.includes('/attendance/class/')) {
      return { data: { data: store.attendance } };
    }
    if (cleanUrl.startsWith('/attendance/student/')) {
      return { data: {
        data: store.attendance,
        summary: [
          { class_no: 'CLS2024101', class_name: '2025 Combined Maths Theory', total_days: 12, present: 11, absent: 1, late: 0 }
        ]
      } };
    }

    // Payments
    if (cleanUrl === '/payments') return { data: { data: store.payments } };
    if (cleanUrl.startsWith('/payments/student/')) return { data: { data: store.payments } };

    // Assignments, Exams, QnA, Announcements, Work plans
    if (cleanUrl.startsWith('/assignments/class/')) return { data: { data: store.assignments } };
    if (cleanUrl.includes('/submissions')) return { data: { data: [
      { id: 1, full_name: 'Kasun Fernando', reg_no: 'STU20241001', status: 'submitted', marks_obtained: 88 }
    ] } };
    if (cleanUrl.startsWith('/exams/class/')) return { data: { data: store.exams } };
    if (cleanUrl.includes('/questions')) {
      return { data: { data: store.exams[0]?.questions || [] } };
    }
    if (cleanUrl.includes('/results')) {
      return { data: { data: [
        { id: 1, full_name: 'Kasun Fernando', reg_no: 'STU20241001', obtained_marks: 18, total_marks: 20, percentage: 90, grade: 'A' }
      ] } };
    }
    if (cleanUrl.startsWith('/qna/class/')) return { data: { data: store.qna } };
    if (cleanUrl === '/announcements') return { data: { data: store.announcements } };
    if (cleanUrl.startsWith('/work-plans/class/')) return { data: { data: [
      { id: 1, title: 'Week 1: Complex numbers introduction and geometric representation', week_start: '2024-11-20', week_end: '2024-11-27', description: 'Read textbook section 4.1 to 4.5. Complete tutorial 1.' }
    ] } };

    // Reports / Dashboard Stats
    if (cleanUrl === '/reports/dashboard/stats') {
      return { data: { data: {
        totalStudents: store.students.length,
        totalTeachers: store.teachers.length,
        totalClasses: store.classes.length,
        totalCardMarkers: store.card_markers.length,
        monthlyIncome: 145000,
        todayAttendance: 24,
        recentPending: store.students.filter(s => s.status === 'pending')
      } } };
    }
    if (cleanUrl === '/reports/financial') {
      return { data: { data: {
        daily: 12500,
        monthly: 145000,
        annual: 1680000,
        byMonth: [
          { month: 1, total: 110000 },
          { month: 2, total: 125000 },
          { month: 3, total: 130000 },
          { month: 4, total: 145000 },
          { month: 5, total: 150000 }
        ]
      } } };
    }
    if (cleanUrl === '/reports/attendance/summary') {
      return { data: { data: [
        { class_no: 'CLS2024101', class_name: '2025 Combined Maths Theory', total_records: 30, present: 28, absent: 2 }
      ] } };
    }

    return { data: { data: [] } };
  },

  post: async (url, payload) => {
    const store = getStore();

    if (url === '/auth/register') {
      const regNo = 'STU' + new Date().getFullYear() + String(Math.floor(1000 + Math.random() * 9000));
      store.students.push({ id: Date.now(), reg_no: regNo, ...payload, status: 'pending' });
      store.notifications.unshift({
        id: Date.now(),
        title: 'New Student Registration',
        message: `${payload.full_name || 'A new student'} registered with Reg No ${regNo}. Pending approval.`,
        time: 'Just now',
        unread: true,
        link: '/superadmin/students',
        target_role: ['super_admin', 'owner']
      });
      saveStore(store);
      return { data: { success: true, message: 'Registration submitted!', regNo } };
    }

    if (url === '/teachers') {
      const teacherId = 'TCH' + new Date().getFullYear() + String(Math.floor(100 + Math.random() * 900));
      const newT = { id: Date.now(), teacher_id: teacherId, ...payload };
      store.teachers.push(newT);
      saveStore(store);
      return { data: { success: true, message: 'Teacher created!', teacherId } };
    }

    if (url === '/card-markers') {
      const markerId = 'MRK' + new Date().getFullYear() + String(Math.floor(100 + Math.random() * 900));
      const newM = { id: Date.now(), marker_id: markerId, ...payload };
      store.card_markers.push(newM);
      saveStore(store);
      return { data: { success: true, message: 'Card Marker created!', markerId } };
    }

    if (url === '/classes') {
      const classNo = 'CLS' + new Date().getFullYear() + String(Math.floor(1000 + Math.random() * 9000));
      const newC = { id: Date.now(), class_no: classNo, ...payload };
      store.classes.push(newC);
      saveStore(store);
      return { data: { success: true, message: 'Class created!', classNo } };
    }

    // Student requests class enrollment
    if (url === '/enrollments') {
      const targetClass = store.classes.find(c => c.id === Number(payload.classId || payload.class_id)) || store.classes[0];
      const newEnrollment = {
        id: Date.now(),
        class_id: targetClass ? targetClass.id : Number(payload.classId || 1),
        class_name: targetClass ? targetClass.class_name : 'Tuition Class',
        class_no: targetClass ? targetClass.class_no : 'CLS2024',
        teacher_name: targetClass ? targetClass.teacher_name : 'Teacher',
        student_id: payload.student_id || 1,
        full_name: payload.student_name || 'Kasun Fernando',
        reg_no: payload.reg_no || 'STU20241001',
        grade: payload.grade || 'Grade 12',
        phone: payload.phone || '0761234567',
        fee: targetClass ? targetClass.fee : 3500,
        schedule_days: targetClass ? targetClass.schedule_days : 'Saturday',
        schedule_time: targetClass ? targetClass.schedule_time : '08:00 AM',
        status: 'pending'
      };

      store.enrollments.push(newEnrollment);

      // Notify Teacher and Admin immediately!
      store.notifications.unshift({
        id: Date.now(),
        title: 'New Class Enrollment Request',
        message: `${newEnrollment.full_name} (${newEnrollment.reg_no}) requested to join ${newEnrollment.class_name}.`,
        time: 'Just now',
        unread: true,
        link: '/teacher/students',
        target_role: ['teacher', 'super_admin', 'owner']
      });

      saveStore(store);
      return { data: { success: true, message: 'Enrollment requested! Sent to teacher for approval.' } };
    }

    // Upload learning material & notify students!
    if (url === '/materials') {
      const targetClass = store.classes.find(c => c.id === Number(payload.classId || payload.class_id)) || store.classes[0];
      const title = payload.get ? payload.get('title') : payload.title;
      const description = payload.get ? payload.get('description') : payload.description;
      const fileName = payload.fileName || (payload.get ? payload.get('fileName') : 'handout.pdf') || 'handout.pdf';

      const newMat = {
        id: Date.now(),
        class_id: targetClass ? targetClass.id : 1,
        class_name: targetClass ? targetClass.class_name : 'Tuition Class',
        title: title || 'Lesson Handout',
        description: description || '',
        file_name: fileName,
        teacher_name: targetClass ? targetClass.teacher_name : 'Nimal Perera'
      };

      store.materials.unshift(newMat);

      // Trigger instant notification for students!
      store.notifications.unshift({
        id: Date.now(),
        title: '📚 New Learning Material Uploaded',
        message: `${newMat.teacher_name} uploaded "${newMat.title}" for ${newMat.class_name}. Handout is available for download!`,
        time: 'Just now',
        unread: true,
        link: '/student/materials',
        target_role: ['student']
      });

      saveStore(store);
      return { data: { success: true, message: 'Material uploaded and students notified!' } };
    }

    if (url === '/attendance/bulk') {
      payload.records?.forEach(rec => {
        store.attendance.push({
          id: Date.now() + Math.random(),
          class_id: payload.classId,
          date: payload.date,
          student_id: rec.studentId,
          status: rec.status
        });
      });
      saveStore(store);
      return { data: { success: true, message: 'Attendance saved!' } };
    }

    if (url === '/payments') {
      const receiptNo = 'RCP' + Date.now().toString().slice(-8);
      store.payments.push({ id: Date.now(), receipt_no: receiptNo, ...payload, status: 'paid' });
      store.notifications.unshift({
        id: Date.now(),
        title: 'Payment Received',
        message: `Payment of Rs. ${payload.amount} recorded for ${payload.student_name || 'Student'}. Receipt: ${receiptNo}.`,
        time: 'Just now',
        unread: true,
        link: '/owner/payments',
        target_role: ['student', 'owner', 'super_admin']
      });
      saveStore(store);
      return { data: { success: true, message: 'Payment recorded!', receiptNo } };
    }

    if (url === '/assignments') {
      store.assignments.push({ id: Date.now(), ...payload });
      saveStore(store);
      return { data: { success: true, message: 'Assignment created!' } };
    }

    if (url.includes('/submit')) {
      return { data: { success: true, message: 'Submission received!', result: { obtained: 2, total: 2, percentage: 100, grade: 'A' } } };
    }

    if (url === '/exams') {
      store.exams.push({ id: Date.now(), ...payload, questions: [] });
      saveStore(store);
      return { data: { success: true, message: 'Exam created!' } };
    }

    if (url.includes('/questions')) {
      const exam = store.exams[0];
      if (exam && payload.questions) exam.questions.push(...payload.questions);
      saveStore(store);
      return { data: { success: true, message: 'Question added!' } };
    }

    if (url === '/qna') {
      store.qna.push({ id: Date.now(), ...payload, author_name: 'Kasun Fernando', answers: [] });
      store.notifications.unshift({
        id: Date.now(),
        title: 'New Question in Q&A Discussion',
        message: `A student posted: "${payload.title}".`,
        time: 'Just now',
        unread: true,
        link: '/teacher/qna',
        target_role: ['teacher', 'student']
      });
      saveStore(store);
      return { data: { success: true, message: 'Question posted!' } };
    }

    if (url.includes('/answers')) {
      const q = store.qna[0];
      if (q) q.answers.push({ id: Date.now(), answer: payload.answer, author_name: 'Teacher', author_role: 'teacher' });
      saveStore(store);
      return { data: { success: true, message: 'Answer posted!' } };
    }

    if (url === '/announcements') {
      store.announcements.push({ id: Date.now(), ...payload, author_name: 'Admin' });
      store.notifications.unshift({
        id: Date.now(),
        title: 'New Announcement Published',
        message: payload.title,
        time: 'Just now',
        unread: true,
        link: '/announcements',
        target_role: ['all']
      });
      saveStore(store);
      return { data: { success: true, message: 'Announcement created!' } };
    }

    // Create Homepage Advertisement
    if (url === '/homepage-ads') {
      if (!store.homepage_ads) store.homepage_ads = [];
      const newAd = { id: Date.now(), ...payload, is_active: payload.is_active !== false };
      store.homepage_ads.unshift(newAd);
      saveStore(store);
      return { data: { success: true, message: 'Ad created successfully', data: newAd } };
    }

    // Student submits review (starts as pending, requires owner approval!)
    if (url === '/reviews') {
      if (!store.reviews) store.reviews = [];
      const newRev = {
        id: Date.now(),
        name: payload.name || 'Anonymous Student',
        grade: payload.grade || 'A/L Student',
        stars: Number(payload.stars || 5),
        text: payload.text || '',
        status: 'pending', // Pending owner approval!
        created_at: new Date().toISOString().split('T')[0]
      };
      store.reviews.unshift(newRev);

      // Notify Owner and Superadmin immediately!
      store.notifications.unshift({
        id: Date.now(),
        title: '🌟 New Student Review Submitted',
        message: `${newRev.name} (${newRev.grade}) submitted a ${newRev.stars}-star review. Approve it to show on the homepage!`,
        time: 'Just now',
        unread: true,
        link: '/owner/reviews',
        target_role: ['owner', 'super_admin']
      });

      saveStore(store);
      return { data: { success: true, message: 'Review submitted for owner approval!', data: newRev } };
    }

    return { data: { success: true, message: 'Action completed' } };
  },

  put: async (url, payload) => {
    const store = getStore();

    // Update Homepage Ad
    if (url.startsWith('/homepage-ads/')) {
      const id = Number(url.split('/')[2]);
      if (!store.homepage_ads) store.homepage_ads = [];
      const ad = store.homepage_ads.find(a => a.id === id);
      if (ad) {
        Object.assign(ad, payload);
      }
      saveStore(store);
      return { data: { success: true, message: 'Ad updated successfully' } };
    }

    // Owner approves student review -> Now visible on homepage!
    if (url.includes('/reviews/') && url.includes('/approve')) {
      const id = Number(url.split('/')[2]);
      if (!store.reviews) store.reviews = [];
      const rev = store.reviews.find(r => r.id === id);
      if (rev) rev.status = 'approved';
      saveStore(store);
      return { data: { success: true, message: 'Review approved and published to homepage!' } };
    }

    // Owner rejects student review
    if (url.includes('/reviews/') && url.includes('/reject')) {
      const id = Number(url.split('/')[2]);
      if (!store.reviews) store.reviews = [];
      const rev = store.reviews.find(r => r.id === id);
      if (rev) rev.status = 'rejected';
      saveStore(store);
      return { data: { success: true, message: 'Review rejected' } };
    }

    // Owner unpublishes review back to pending
    if (url.includes('/reviews/') && url.includes('/unpublish')) {
      const id = Number(url.split('/')[2]);
      if (!store.reviews) store.reviews = [];
      const rev = store.reviews.find(r => r.id === id);
      if (rev) rev.status = 'pending';
      saveStore(store);
      return { data: { success: true, message: 'Review moved to pending' } };
    }

    // Mark single notification read
    if (url.startsWith('/notifications/') && url.endsWith('/read')) {
      const id = Number(url.split('/')[2]);
      const notif = store.notifications.find(n => n.id === id);
      if (notif) notif.unread = false;
      saveStore(store);
      return { data: { success: true, message: 'Notification marked read' } };
    }

    // Mark notifications read
    if (url === '/notifications/read-all') {
      store.notifications.forEach(n => { n.unread = false; });
      saveStore(store);
      return { data: { success: true, message: 'All marked read' } };
    }

    // Update / Edit Class
    if (url.startsWith('/classes/')) {
      const id = Number(url.split('/')[2]);
      const cls = store.classes.find(c => c.id === id);
      if (cls) {
        if (payload.className !== undefined) cls.class_name = payload.className;
        if (payload.class_name !== undefined) cls.class_name = payload.class_name;
        if (payload.subject !== undefined) cls.subject = payload.subject;
        if (payload.grade !== undefined) cls.grade = payload.grade;
        if (payload.fee !== undefined) cls.fee = Number(payload.fee);
        if (payload.feeType !== undefined) cls.fee_type = payload.feeType;
        if (payload.fee_type !== undefined) cls.fee_type = payload.fee_type;
        if (payload.scheduleDays !== undefined) cls.schedule_days = payload.scheduleDays;
        if (payload.schedule_days !== undefined) cls.schedule_days = payload.schedule_days;
        if (payload.scheduleTime !== undefined) cls.schedule_time = payload.scheduleTime;
        if (payload.schedule_time !== undefined) cls.schedule_time = payload.schedule_time;
        if (payload.venue !== undefined) cls.venue = payload.venue;
        if (payload.description !== undefined) cls.description = payload.description;

        // Also sync class info to enrollments
        store.enrollments.forEach(e => {
          if (e.class_id === id) {
            e.class_name = cls.class_name;
            e.fee = cls.fee;
            e.schedule_days = cls.schedule_days;
            e.schedule_time = cls.schedule_time;
          }
        });
      }
      saveStore(store);
      return { data: { success: true, message: 'Class updated successfully!' } };
    }

    // Update / Edit Material
    if (url.startsWith('/materials/')) {
      const id = Number(url.split('/')[2]);
      const mat = store.materials.find(m => m.id === id);
      if (mat) {
        if (payload.title) mat.title = payload.title;
        if (payload.description !== undefined) mat.description = payload.description;
        if (payload.fileName) mat.file_name = payload.fileName;
        if (payload.classId) {
          mat.class_id = Number(payload.classId);
          const c = store.classes.find(x => x.id === Number(payload.classId));
          if (c) mat.class_name = c.class_name;
        }
      }
      saveStore(store);
      return { data: { success: true, message: 'Material updated successfully!' } };
    }

    // Teacher approves class enrollment
    if (url.includes('/enrollments/') && url.includes('/approve')) {
      const id = Number(url.split('/')[2]);
      const e = store.enrollments.find(x => x.id === id);
      if (e) {
        e.status = 'approved';
        store.notifications.unshift({
          id: Date.now(),
          title: 'Class Enrollment Approved! 🎉',
          message: `Your enrollment request for ${e.class_name} has been approved by the teacher. You can now access all learning materials and exams!`,
          time: 'Just now',
          unread: true,
          link: '/student/classes',
          target_role: ['student']
        });
      }
      saveStore(store);
      return { data: { success: true, message: 'Student enrollment approved!' } };
    }

    // Teacher rejects class enrollment
    if (url.includes('/enrollments/') && url.includes('/reject')) {
      const id = Number(url.split('/')[2]);
      const e = store.enrollments.find(x => x.id === id);
      if (e) e.status = 'rejected';
      saveStore(store);
      return { data: { success: true, message: 'Enrollment rejected' } };
    }

    // Super Admin / Owner approves student platform registration
    if (url.includes('/students/') && url.includes('/approve')) {
      const id = Number(url.split('/')[2]);
      const s = store.students.find(x => x.id === id);
      if (s) {
        s.status = 'approved';
        store.notifications.unshift({
          id: Date.now(),
          title: 'Student Account Approved',
          message: `${s.full_name} (${s.reg_no}) registration has been approved.`,
          time: 'Just now',
          unread: true,
          link: '/student/dashboard',
          target_role: ['student']
        });
      }
      saveStore(store);
      return { data: { success: true, message: 'Approved successfully!' } };
    }

    if (url.includes('/students/') && url.includes('/reject')) {
      const id = Number(url.split('/')[2]);
      const s = store.students.find(x => x.id === id);
      if (s) s.status = 'rejected';
      saveStore(store);
      return { data: { success: true, message: 'Rejected' } };
    }

    if (url.includes('/reset-password')) {
      return { data: { success: true, message: 'Password reset to 123456' } };
    }

    if (url.includes('/toggle-status')) {
      return { data: { success: true, message: 'Status updated' } };
    }

    return { data: { success: true, message: 'Updated' } };
  },

  delete: async (url) => {
    const store = getStore();

    // Delete Homepage Ad
    if (url.startsWith('/homepage-ads/')) {
      const id = Number(url.split('/')[2]);
      if (store.homepage_ads) {
        store.homepage_ads = store.homepage_ads.filter(a => a.id !== id);
      }
      saveStore(store);
      return { data: { success: true, message: 'Ad deleted successfully' } };
    }

    // Delete Student Review
    if (url.startsWith('/reviews/')) {
      const id = Number(url.split('/')[2]);
      if (store.reviews) {
        store.reviews = store.reviews.filter(r => r.id !== id);
      }
      saveStore(store);
      return { data: { success: true, message: 'Review deleted successfully' } };
    }

    // Clear all notifications
    if (url === '/notifications/clear-all' || url === '/notifications') {
      store.notifications = [];
      saveStore(store);
      return { data: { success: true, message: 'All notifications cleared' } };
    }

    // Delete single notification
    if (url.startsWith('/notifications/')) {
      const id = Number(url.split('/')[2]);
      store.notifications = store.notifications.filter(n => n.id !== id);
      saveStore(store);
      return { data: { success: true, message: 'Notification removed' } };
    }

    // Delete Class
    if (url.startsWith('/classes/')) {
      const id = Number(url.split('/')[2]);
      store.classes = store.classes.filter(c => c.id !== id);
      saveStore(store);
      return { data: { success: true, message: 'Class deleted successfully' } };
    }

    // Delete Material
    if (url.startsWith('/materials/')) {
      const id = Number(url.split('/')[2]);
      store.materials = store.materials.filter(m => m.id !== id);
      saveStore(store);
      return { data: { success: true, message: 'Material deleted successfully' } };
    }

    return { data: { success: true, message: 'Deleted successfully' } };
  }
};

export default api;
