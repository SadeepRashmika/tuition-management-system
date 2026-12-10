import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updatePassword
} from 'firebase/auth';
import { auth, db, storage } from '../firebase/config';

// ==========================================
// 1. AUTHENTICATION SERVICES
// ==========================================
export const loginWithFirebase = async (identifier, password) => {
  // Support either full email or username/RegNo
  let email = identifier.trim();
  if (!email.includes('@')) {
    email = `${identifier.trim().toLowerCase()}@tuition.lk`;
  }

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;

  // Fetch role and details from Firestore
  const userDoc = await getDoc(doc(db, 'users', uid));
  let userData = userDoc.exists() ? userDoc.data() : null;

  if (!userData) {
    // Check if user is superadmin or owner fallback
    userData = {
      uid,
      email,
      role: email.includes('superadmin') ? 'super_admin' : email.includes('owner') ? 'owner' : 'student',
      full_name: email.split('@')[0]
    };
    await setDoc(doc(db, 'users', uid), userData, { merge: true });
  }

  return { uid, ...userData };
};

export const logoutFromFirebase = async () => {
  await signOut(auth);
};

export const changeUserPassword = async (newPassword) => {
  if (auth.currentUser) {
    await updatePassword(auth.currentUser, newPassword);
  }
};

// ==========================================
// 2. STUDENT REGISTRATION & APPROVAL
// ==========================================
export const registerStudentPending = async (studentData) => {
  const regNo = 'STU' + new Date().getFullYear() + String(Math.floor(1000 + Math.random() * 9000));
  const docRef = await addDoc(collection(db, 'students'), {
    ...studentData,
    reg_no: regNo,
    status: 'pending',
    created_at: serverTimestamp()
  });
  return { id: docRef.id, reg_no: regNo };
};

export const getStudents = async (statusFilter = null) => {
  const colRef = collection(db, 'students');
  const q = statusFilter ? query(colRef, where('status', '==', statusFilter)) : query(colRef, orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const approveStudent = async (studentId, student) => {
  const tempPassword = 'password123';
  const email = student.email || `${student.reg_no.toLowerCase()}@tuition.lk`;

  // Create Firebase Auth user for the student
  let uid = null;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, tempPassword);
    uid = cred.user.uid;
  } catch (err) {
    // If user already exists in Auth, generate dummy UID
    uid = 'stu_' + student.reg_no;
  }

  // Create/Update Firestore users profile
  await setDoc(doc(db, 'users', uid), {
    uid,
    username: student.reg_no,
    email,
    role: 'student',
    full_name: student.full_name,
    phone: student.phone || '',
    student_id: studentId,
    created_at: serverTimestamp()
  });

  // Mark student as approved
  await updateDoc(doc(db, 'students', studentId), {
    status: 'approved',
    user_uid: uid,
    approved_at: serverTimestamp()
  });

  return { username: student.reg_no, email, defaultPassword: tempPassword };
};

export const rejectStudent = async (studentId) => {
  await updateDoc(doc(db, 'students', studentId), { status: 'rejected' });
};

// ==========================================
// 3. TEACHER MANAGEMENT
// ==========================
export const getTeachers = async () => {
  const snap = await getDocs(collection(db, 'teachers'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const createTeacher = async (teacherData) => {
  const teacherId = 'TCH' + new Date().getFullYear() + String(Math.floor(100 + Math.random() * 900));
  const email = teacherData.email || `${teacherId.toLowerCase()}@tuition.lk`;
  const defaultPass = 'password123';

  let uid = null;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, defaultPass);
    uid = cred.user.uid;
  } catch (err) {
    uid = 'tch_' + teacherId;
  }

  await setDoc(doc(db, 'users', uid), {
    uid,
    username: teacherId,
    email,
    role: 'teacher',
    full_name: teacherData.fullName,
    phone: teacherData.phone || '',
    created_at: serverTimestamp()
  });

  const docRef = await addDoc(collection(db, 'teachers'), {
    user_uid: uid,
    teacher_id: teacherId,
    full_name: teacherData.fullName,
    subject: teacherData.subject,
    qualification: teacherData.qualification || '',
    experience: Number(teacherData.experience || 0),
    phone: teacherData.phone || '',
    email,
    created_at: serverTimestamp()
  });

  return { id: docRef.id, teacherId, defaultPassword: defaultPass };
};

// ==========================================
// 4. CARD MARKER MANAGEMENT
// ==========================================
export const getCardMarkers = async () => {
  const snap = await getDocs(collection(db, 'card_markers'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const createCardMarker = async (data) => {
  const markerId = 'MRK' + new Date().getFullYear() + String(Math.floor(100 + Math.random() * 900));
  const email = data.email || `${markerId.toLowerCase()}@tuition.lk`;
  const defaultPass = 'password123';

  let uid = null;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, defaultPass);
    uid = cred.user.uid;
  } catch (err) {
    uid = 'mrk_' + markerId;
  }

  await setDoc(doc(db, 'users', uid), {
    uid,
    username: markerId,
    email,
    role: 'card_marker',
    full_name: data.fullName,
    phone: data.phone || '',
    created_at: serverTimestamp()
  });

  const docRef = await addDoc(collection(db, 'card_markers'), {
    user_uid: uid,
    marker_id: markerId,
    full_name: data.fullName,
    phone: data.phone || '',
    email,
    created_at: serverTimestamp()
  });

  return { id: docRef.id, markerId, defaultPassword: defaultPass };
};

// ==========================================
// 5. CLASSES & ENROLLMENTS
// ==========================================
export const getClasses = async (teacherUid = null) => {
  const colRef = collection(db, 'classes');
  const q = teacherUid ? query(colRef, where('teacher_uid', '==', teacherUid)) : colRef;
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const createClass = async (classData, teacherUser) => {
  const classNo = 'CLS' + new Date().getFullYear() + String(Math.floor(1000 + Math.random() * 9000));
  const docRef = await addDoc(collection(db, 'classes'), {
    class_no: classNo,
    class_name: classData.className,
    subject: classData.subject || '',
    grade: classData.grade || '',
    fee: Number(classData.fee || 0),
    fee_type: classData.feeType || 'monthly',
    schedule_days: classData.scheduleDays || '',
    schedule_time: classData.scheduleTime || '',
    venue: classData.venue || 'Main Hall / Online',
    teacher_name: teacherUser?.full_name || 'Teacher',
    teacher_uid: teacherUser?.uid || '',
    is_active: true,
    created_at: serverTimestamp()
  });
  return { id: docRef.id, class_no: classNo };
};

export const requestEnrollment = async (classId, classData, student) => {
  const docRef = await addDoc(collection(db, 'enrollments'), {
    class_id: classId,
    class_no: classData.class_no,
    class_name: classData.class_name,
    fee: classData.fee,
    schedule_days: classData.schedule_days,
    schedule_time: classData.schedule_time,
    teacher_name: classData.teacher_name,
    teacher_uid: classData.teacher_uid || '',
    student_uid: student.uid || '',
    student_name: student.full_name || '',
    reg_no: student.username || student.reg_no || '',
    status: 'pending',
    created_at: serverTimestamp()
  });
  return docRef.id;
};

export const getEnrollmentsByClass = async (classId) => {
  const q = query(collection(db, 'enrollments'), where('class_id', '==', classId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getMyEnrollments = async (studentUid) => {
  const q = query(collection(db, 'enrollments'), where('student_uid', '==', studentUid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const updateEnrollmentStatus = async (enrollmentId, status) => {
  await updateDoc(doc(db, 'enrollments', enrollmentId), { status });
};

// ==========================================
// 6. ATTENDANCE (Present / Late / Absent)
// ==========================================
export const markAttendanceBulk = async (classId, date, records) => {
  for (const r of records) {
    const docId = `${classId}_${r.studentId}_${date}`;
    await setDoc(doc(db, 'attendance', docId), {
      class_id: classId,
      student_id: r.studentId,
      date,
      status: r.status,
      timestamp: serverTimestamp()
    }, { merge: true });
  }
};

export const getAttendanceByClassAndDate = async (classId, date) => {
  const q = query(collection(db, 'attendance'), where('class_id', '==', classId), where('date', '==', date));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ==========================================
// 7. PAYMENTS & FINANCIAL REPORTS
// ==========================================
export const recordPayment = async (data) => {
  const receiptNo = 'RCP' + Date.now().toString().slice(-8);
  const docRef = await addDoc(collection(db, 'payments'), {
    student_id: data.studentId,
    student_name: data.studentName || '',
    reg_no: data.regNo || '',
    class_id: data.classId,
    class_name: data.className || '',
    amount: Number(data.amount),
    month: data.month,
    year: Number(data.year),
    payment_method: data.paymentMethod || 'cash',
    status: 'paid',
    receipt_no: receiptNo,
    created_at: serverTimestamp()
  });
  return { id: docRef.id, receiptNo };
};

export const getPayments = async () => {
  const q = query(collection(db, 'payments'), orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ==========================================
// 8. LEARNING MATERIALS & FIREBASE STORAGE
// ==========================================
export const uploadLectureMaterial = async (classId, title, description, file, teacherName) => {
  let fileUrl = '';
  let fileName = '';

  if (file) {
    fileName = `${Date.now()}_${file.name}`;
    const storageRef = ref(storage, `materials/${classId}/${fileName}`);
    const uploadRes = await uploadBytes(storageRef, file);
    fileUrl = await getDownloadURL(uploadRes.ref);
  }

  const docRef = await addDoc(collection(db, 'materials'), {
    class_id: classId,
    title,
    description: description || '',
    file_name: file?.name || fileName,
    file_url: fileUrl,
    teacher_name: teacherName || '',
    created_at: serverTimestamp()
  });

  return docRef.id;
};

export const getMaterialsByClass = async (classId) => {
  const q = query(collection(db, 'materials'), where('class_id', '==', classId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ==========================================
// 9. EXAMS & SUBMISSIONS (AUTO MCQ SCORING)
// ==========================================
export const createExam = async (classId, examData) => {
  const docRef = await addDoc(collection(db, 'exams'), {
    class_id: classId,
    title: examData.title,
    duration_minutes: Number(examData.durationMinutes || 60),
    total_marks: Number(examData.totalMarks || 100),
    questions: [],
    created_at: serverTimestamp()
  });
  return docRef.id;
};

export const addQuestionsToExam = async (examId, questions) => {
  const examRef = doc(db, 'exams', examId);
  const examSnap = await getDoc(examRef);
  const existing = examSnap.data()?.questions || [];
  await updateDoc(examRef, {
    questions: [...existing, ...questions]
  });
};

export const getExamsByClass = async (classId) => {
  const q = query(collection(db, 'exams'), where('class_id', '==', classId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const submitExamAnswers = async (examId, exam, answers, student) => {
  let obtained = 0;
  let total = 0;

  (exam.questions || []).forEach((q, idx) => {
    const qMarks = Number(q.marks || 1);
    total += qMarks;
    const studentAns = answers[idx] || answers[q.question];
    if (studentAns && studentAns.toLowerCase() === String(q.correctAnswer).toLowerCase()) {
      obtained += qMarks;
    }
  });

  const percentage = total > 0 ? Math.round((obtained / total) * 100) : 0;
  let grade = 'F';
  if (percentage >= 75) grade = 'A';
  else if (percentage >= 65) grade = 'B';
  else if (percentage >= 55) grade = 'C';
  else if (percentage >= 40) grade = 'S';

  const docRef = await addDoc(collection(db, 'exam_submissions'), {
    exam_id: examId,
    exam_title: exam.title,
    student_uid: student.uid,
    student_name: student.full_name,
    reg_no: student.username || '',
    answers,
    obtained_marks: obtained,
    total_marks: total,
    percentage,
    grade,
    submitted_at: serverTimestamp()
  });

  return { obtained, total, percentage, grade };
};

// ==========================================
// 10. Q&A DISCUSSIONS
// ==========================================
export const getQuestionsByClass = async (classId) => {
  const q = query(collection(db, 'qna_questions'), where('class_id', '==', classId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const postQuestion = async (classId, title, body, user) => {
  return await addDoc(collection(db, 'qna_questions'), {
    class_id: classId,
    title,
    body,
    author_name: user.full_name,
    author_uid: user.uid,
    answers: [],
    created_at: serverTimestamp()
  });
};

export const postAnswer = async (questionId, answerText, user) => {
  const qRef = doc(db, 'qna_questions', questionId);
  const qSnap = await getDoc(qRef);
  const existingAnswers = qSnap.data()?.answers || [];

  const newAns = {
    id: 'ans_' + Date.now(),
    answer: answerText,
    author_name: user.full_name,
    author_role: user.role,
    is_best_answer: false,
    created_at: new Date().toISOString()
  };

  await updateDoc(qRef, {
    answers: [...existingAnswers, newAns]
  });
};

// ==========================================
// 11. ANNOUNCEMENTS
// ==========================================
export const getAnnouncements = async () => {
  const q = query(collection(db, 'announcements'), orderBy('created_at', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const createAnnouncement = async (title, content, targetRole, user) => {
  return await addDoc(collection(db, 'announcements'), {
    title,
    content,
    target_role: targetRole || 'all',
    author_name: user?.full_name || 'Admin',
    created_at: serverTimestamp()
  });
};
