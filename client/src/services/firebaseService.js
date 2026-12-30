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
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updatePassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db, storage, getSecondaryAuth } from '../firebase/config';
import { buildStudentQrCode, parseStudentQrPayload, getLocalDateString } from '../utils/qrHelper';
import { MAX_FIRESTORE_FILE_BYTES, readFileAsDataUrl } from '../utils/fileHelper';

function sortByCreatedDesc(items) {
  return [...items].sort((a, b) => {
    const ta = a.created_at?.toMillis ? a.created_at.toMillis() : new Date(a.created_at || 0).getTime();
    const tb = b.created_at?.toMillis ? b.created_at.toMillis() : new Date(b.created_at || 0).getTime();
    return tb - ta;
  });
}

function serializeDoc(d) {
  const data = d.data();
  const out = { id: d.id, ...data };
  if (out.created_at?.toDate) {
    out.created_at = out.created_at.toDate().toISOString();
  }
  if (out.approved_at?.toDate) {
    out.approved_at = out.approved_at.toDate().toISOString();
  }
  if (out.timestamp?.toDate) {
    out.timestamp = out.timestamp.toDate().toISOString();
  }
  return out;
}

async function createSecondaryAuthAccount(authEmail, password) {
  const secAuth = getSecondaryAuth();
  try {
    const cred = await createUserWithEmailAndPassword(secAuth, authEmail, password);
    return cred.user.uid;
  } catch (err) {
    if (err?.code === 'auth/email-already-in-use') {
      try {
        const cred = await signInWithEmailAndPassword(secAuth, authEmail, password);
        return cred.user.uid;
      } catch {
        return null;
      }
    }
    throw err;
  } finally {
    try {
      await signOut(secAuth);
    } catch {}
  }
}

// ==========================================
// 1. AUTHENTICATION SERVICES
// ==========================================
export const loginWithFirebase = async (identifier, password) => {
  let email = identifier.trim();
  if (!email.includes('@')) {
    email = `${identifier.trim().toLowerCase()}@tuition.lk`;
  }

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;

  const userDoc = await getDoc(doc(db, 'users', uid));
  let userData = userDoc.exists() ? userDoc.data() : null;

  if (userData && userData.is_active === 0) {
    await signOut(auth);
    throw new Error('This account is deactivated. Contact administrator.');
  }

  if (!userData) {
    const prefix = email.split('@')[0].toLowerCase();
    const role = prefix.includes('superadmin')
      ? 'super_admin'
      : prefix.includes('owner')
        ? 'owner'
        : prefix.startsWith('tch')
          ? 'teacher'
          : prefix.startsWith('mrk')
            ? 'card_marker'
            : 'student';

    userData = {
      uid,
      username: prefix.toUpperCase().startsWith('TCH') || prefix.toUpperCase().startsWith('MRK') || prefix.toUpperCase().startsWith('STU')
        ? prefix.toUpperCase()
        : prefix,
      email,
      auth_email: email,
      role,
      full_name: prefix,
      is_active: 1,
      created_at: serverTimestamp()
    };
    await setDoc(doc(db, 'users', uid), userData, { merge: true });
  }

  return { uid, ...userData };
};

export const ensureDemoFirebaseAccount = async (demoConfig) => {
  const authEmail = `${demoConfig.username.toLowerCase()}@tuition.lk`;
  let uid = null;

  try {
    const cred = await signInWithEmailAndPassword(auth, authEmail, 'password123');
    uid = cred.user.uid;
  } catch (err) {
    if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential' || err?.code === 'auth/invalid-login-credentials') {
      const cred = await createUserWithEmailAndPassword(auth, authEmail, 'password123');
      uid = cred.user.uid;
    } else {
      throw err;
    }
  }

  const userRef = doc(db, 'users', uid);
  const existingUser = await getDoc(userRef);
  let userData = existingUser.exists() ? existingUser.data() : null;

  if (!userData) {
    userData = {
      uid,
      username: demoConfig.username,
      email: demoConfig.email,
      auth_email: authEmail,
      role: demoConfig.role,
      full_name: demoConfig.full_name,
      phone: demoConfig.phone || '',
      is_active: 1,
      created_at: serverTimestamp()
    };
    await setDoc(userRef, userData, { merge: true });
  }

  // Ensure corresponding profile doc exists in Firestore for role-specific dashboards
  if (demoConfig.role === 'teacher') {
    const snap = await getDocs(query(collection(db, 'teachers'), where('teacher_id', '==', demoConfig.username)));
    if (snap.empty) {
      await addDoc(collection(db, 'teachers'), {
        user_uid: uid,
        teacher_id: demoConfig.username,
        full_name: demoConfig.full_name,
        subject: 'Combined Maths',
        qualification: 'B.Sc. (Hons) Eng',
        experience: 8,
        phone: '0721234567',
        email: demoConfig.email,
        created_at: serverTimestamp()
      });
    }
  } else if (demoConfig.role === 'card_marker') {
    const snap = await getDocs(query(collection(db, 'card_markers'), where('marker_id', '==', demoConfig.username)));
    if (snap.empty) {
      await addDoc(collection(db, 'card_markers'), {
        user_uid: uid,
        marker_id: demoConfig.username,
        full_name: demoConfig.full_name,
        phone: '0751234567',
        email: demoConfig.email,
        created_at: serverTimestamp()
      });
    }
  } else if (demoConfig.role === 'student') {
    const snap = await getDocs(query(collection(db, 'students'), where('reg_no', '==', demoConfig.username)));
    if (snap.empty) {
      await addDoc(collection(db, 'students'), {
        user_uid: uid,
        reg_no: demoConfig.username,
        qr_code: buildStudentQrCode(demoConfig.username),
        full_name: demoConfig.full_name,
        grade: 'Grade 12 (A/L)',
        school: 'Ananda College',
        phone: '0761234567',
        email: demoConfig.email,
        parent_name: 'Sunil Fernando',
        parent_phone: '0719876543',
        address: 'Colombo 07',
        status: 'approved',
        created_at: serverTimestamp()
      });
    }
  }

  return { uid, ...userData };
};

export const logoutFromFirebase = async () => {
  await signOut(auth);
};

export const changeUserPassword = async (newPassword) => {
  if (!auth.currentUser) {
    throw new Error('Please sign in again with Firebase to update your password.');
  }
  await updatePassword(auth.currentUser, newPassword);
};

// ==========================================
// 2. USERS MANAGEMENT
// ==========================================
export const getUsers = async () => {
  const snap = await getDocs(collection(db, 'users'));
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const toggleUserStatus = async (userId) => {
  const refDoc = doc(db, 'users', String(userId));
  const snap = await getDoc(refDoc);
  if (!snap.exists()) throw new Error('User not found');
  const nextActive = snap.data().is_active === 0 ? 1 : 0;
  await updateDoc(refDoc, { is_active: nextActive });
  return nextActive;
};

export const resetUserPassword = async (userId) => {
  const refDoc = doc(db, 'users', String(userId));
  const snap = await getDoc(refDoc);
  if (!snap.exists()) throw new Error('User not found');
  const data = snap.data();
  const targetEmail = data.auth_email || data.email;
  if (!targetEmail || targetEmail.endsWith('@tuition.lk')) {
    return {
      sentEmail: false,
      message: `Account uses internal login ID (${data.username}). Update password in Firebase Console → Authentication.`
    };
  }
  await sendPasswordResetEmail(auth, targetEmail);
  return {
    sentEmail: true,
    message: `Password reset link sent to ${targetEmail}`
  };
};

// ==========================================
// 3. STUDENT REGISTRATION & APPROVAL
// ==========================================
export const registerStudentPending = async (studentData) => {
  const regNo = studentData.reg_no || ('STU' + new Date().getFullYear() + String(Math.floor(1000 + Math.random() * 9000)));
  const qrCode = studentData.qr_code || buildStudentQrCode(regNo);
  const docRef = await addDoc(collection(db, 'students'), {
    ...studentData,
    reg_no: regNo,
    qr_code: qrCode,
    status: 'pending',
    created_at: serverTimestamp()
  });

  try {
    await addDoc(collection(db, 'notifications'), {
      title: 'New Student Registration',
      message: `${studentData.full_name || 'A new student'} registered with Reg No ${regNo}. Auto QR Card generated.`,
      time: 'Just now',
      unread: true,
      link: '/superadmin/students',
      target_role: ['super_admin', 'owner'],
      created_at: serverTimestamp()
    });
  } catch {}

  return { id: docRef.id, reg_no: regNo, qr_code: qrCode };
};

export const getStudents = async (statusFilter = null) => {
  const colRef = collection(db, 'students');
  const q = statusFilter ? query(colRef, where('status', '==', statusFilter)) : colRef;
  const snap = await getDocs(q);
  const list = snap.docs.map(d => {
    const item = serializeDoc(d);
    if (!item.qr_code && item.reg_no) {
      item.qr_code = buildStudentQrCode(item.reg_no);
    }
    return item;
  });
  return sortByCreatedDesc(list);
};

export const getStudentById = async (studentId) => {
  const snap = await getDoc(doc(db, 'students', String(studentId)));
  if (!snap.exists()) return null;
  const item = serializeDoc(snap);
  if (!item.qr_code && item.reg_no) {
    item.qr_code = buildStudentQrCode(item.reg_no);
  }
  return item;
};

export const getMyStudentProfile = async (currentUser) => {
  const all = await getStudents();
  if (!all.length) return null;
  if (currentUser) {
    const uname = String(currentUser.username || '').toUpperCase();
    const uemail = String(currentUser.email || '').toLowerCase();
    const matched = all.find(
      s => (currentUser.uid && s.user_uid === currentUser.uid) ||
           (uname && String(s.reg_no || '').toUpperCase() === uname) ||
           (uemail && String(s.email || '').toLowerCase() === uemail)
    );
    if (matched) return matched;
  }
  return all[0];
};

export const approveStudent = async (studentId, student) => {
  const s = student || (await getStudentById(studentId));
  if (!s) throw new Error('Student record not found');

  const tempPassword = 'password123';
  const authEmail = `${s.reg_no.toLowerCase()}@tuition.lk`;
  const contactEmail = s.email || authEmail;

  let uid = s.user_uid || null;
  if (!uid) {
    uid = await createSecondaryAuthAccount(authEmail, tempPassword);
    if (!uid) uid = 'stu_' + s.reg_no;
  }

  await setDoc(doc(db, 'users', uid), {
    uid,
    username: s.reg_no,
    email: contactEmail,
    auth_email: authEmail,
    role: 'student',
    full_name: s.full_name || '',
    phone: s.phone || '',
    student_id: String(studentId),
    is_active: 1,
    created_at: serverTimestamp()
  }, { merge: true });

  await updateDoc(doc(db, 'students', String(studentId)), {
    status: 'approved',
    user_uid: uid,
    qr_code: s.qr_code || buildStudentQrCode(s.reg_no),
    approved_at: serverTimestamp()
  });

  await createNotification({
    title: 'Student Account Approved',
    message: `${s.full_name} (${s.reg_no}) registration has been approved.`,
    link: '/student',
    target_role: ['student']
  });

  return { username: s.reg_no, email: contactEmail, defaultPassword: tempPassword };
};

export const rejectStudent = async (studentId) => {
  await updateDoc(doc(db, 'students', String(studentId)), { status: 'rejected' });
};

export const deleteStudentRecord = async (studentId) => {
  const s = await getStudentById(studentId);
  await deleteDoc(doc(db, 'students', String(studentId)));
  if (s?.user_uid) {
    try {
      await deleteDoc(doc(db, 'users', String(s.user_uid)));
    } catch {}
  }
};

// ==========================================
// 4. TEACHER MANAGEMENT
// ==========================================
export const getTeachers = async () => {
  const snap = await getDocs(collection(db, 'teachers'));
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const getMyTeacherProfile = async (currentUser) => {
  const all = await getTeachers();
  if (!all.length) return null;
  if (currentUser) {
    const uname = String(currentUser.username || '').toUpperCase();
    const matched = all.find(
      t => (currentUser.uid && t.user_uid === currentUser.uid) ||
           (uname && String(t.teacher_id || '').toUpperCase() === uname)
    );
    if (matched) return matched;
  }
  return all[0];
};

export const createTeacher = async (teacherData) => {
  const teacherId = 'TCH' + new Date().getFullYear() + String(Math.floor(100 + Math.random() * 900));
  const fullName = teacherData.fullName || teacherData.full_name || 'Teacher';
  const authEmail = `${teacherId.toLowerCase()}@tuition.lk`;
  const contactEmail = teacherData.email || authEmail;
  const password = String(teacherData.password || '').trim() || 'password123';

  let uid = await createSecondaryAuthAccount(authEmail, password);
  if (!uid) uid = 'tch_' + teacherId;

  await setDoc(doc(db, 'users', uid), {
    uid,
    username: teacherId,
    email: contactEmail,
    auth_email: authEmail,
    role: 'teacher',
    full_name: fullName,
    phone: teacherData.phone || '',
    is_active: 1,
    created_at: serverTimestamp()
  }, { merge: true });

  const docRef = await addDoc(collection(db, 'teachers'), {
    user_uid: uid,
    teacher_id: teacherId,
    full_name: fullName,
    subject: teacherData.subject || '',
    qualification: teacherData.qualification || '',
    experience: Number(teacherData.experience || 0),
    phone: teacherData.phone || '',
    email: contactEmail,
    bio: teacherData.bio || '',
    created_at: serverTimestamp()
  });

  return {
    id: docRef.id,
    teacherId,
    username: teacherId,
    email: contactEmail,
    defaultPassword: password
  };
};

export const deleteTeacher = async (teacherDocId) => {
  const refDoc = doc(db, 'teachers', String(teacherDocId));
  const snap = await getDoc(refDoc);
  const userUid = snap.exists() ? snap.data().user_uid : null;
  await deleteDoc(refDoc);
  if (userUid) {
    try {
      await deleteDoc(doc(db, 'users', String(userUid)));
    } catch {}
  }
};

// ==========================================
// 5. CARD MARKER MANAGEMENT
// ==========================================
export const getCardMarkers = async () => {
  const snap = await getDocs(collection(db, 'card_markers'));
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const createCardMarker = async (data) => {
  const markerId = 'MRK' + new Date().getFullYear() + String(Math.floor(100 + Math.random() * 900));
  const fullName = data.fullName || data.full_name || 'Card Marker';
  const authEmail = `${markerId.toLowerCase()}@tuition.lk`;
  const contactEmail = data.email || authEmail;
  const password = String(data.password || '').trim() || 'password123';

  let uid = await createSecondaryAuthAccount(authEmail, password);
  if (!uid) uid = 'mrk_' + markerId;

  await setDoc(doc(db, 'users', uid), {
    uid,
    username: markerId,
    email: contactEmail,
    auth_email: authEmail,
    role: 'card_marker',
    full_name: fullName,
    phone: data.phone || '',
    is_active: 1,
    created_at: serverTimestamp()
  }, { merge: true });

  const docRef = await addDoc(collection(db, 'card_markers'), {
    user_uid: uid,
    marker_id: markerId,
    full_name: fullName,
    phone: data.phone || '',
    email: contactEmail,
    created_at: serverTimestamp()
  });

  return {
    id: docRef.id,
    markerId,
    username: markerId,
    email: contactEmail,
    defaultPassword: password
  };
};

export const deleteCardMarker = async (markerDocId) => {
  const refDoc = doc(db, 'card_markers', String(markerDocId));
  const snap = await getDoc(refDoc);
  const userUid = snap.exists() ? snap.data().user_uid : null;
  await deleteDoc(refDoc);
  if (userUid) {
    try {
      await deleteDoc(doc(db, 'users', String(userUid)));
    } catch {}
  }
};

// ==========================================
// 6. CLASSES & ENROLLMENTS
// ==========================================
export const getClasses = async (teacherUser = null) => {
  const snap = await getDocs(collection(db, 'classes'));
  const all = sortByCreatedDesc(snap.docs.map(serializeDoc));
  if (!teacherUser || teacherUser.role !== 'teacher') {
    return all;
  }
  return all.filter(
    c => (teacherUser.uid && c.teacher_uid === teacherUser.uid) ||
         (teacherUser.username && String(c.teacher_code || '').toUpperCase() === String(teacherUser.username).toUpperCase()) ||
         (teacherUser.full_name && c.teacher_name === teacherUser.full_name)
  );
};

export const createClass = async (classData, currentUser) => {
  const classNo = 'CLS' + new Date().getFullYear() + String(Math.floor(1000 + Math.random() * 9000));
  let teacherName = currentUser?.full_name || 'Teacher';
  let teacherUid = currentUser?.uid || '';
  let teacherCode = currentUser?.role === 'teacher' ? (currentUser?.username || '') : '';
  let teacherId = classData.teacherId || '';

  if (teacherId) {
    const tSnap = await getDoc(doc(db, 'teachers', String(teacherId)));
    if (tSnap.exists()) {
      teacherName = tSnap.data().full_name || teacherName;
      teacherUid = tSnap.data().user_uid || teacherUid;
      teacherCode = tSnap.data().teacher_id || teacherCode;
    }
  }

  const docRef = await addDoc(collection(db, 'classes'), {
    class_no: classNo,
    class_name: classData.className || classData.class_name || 'Tuition Class',
    subject: classData.subject || '',
    grade: classData.grade || '',
    fee: Number(classData.fee || 0),
    fee_type: classData.feeType || classData.fee_type || 'monthly',
    schedule_days: classData.scheduleDays || classData.schedule_days || '',
    schedule_time: classData.scheduleTime || classData.schedule_time || '',
    venue: classData.venue || 'Main Hall / Online',
    description: classData.description || '',
    teacher_id: teacherId,
    teacher_name: teacherName,
    teacher_uid: teacherUid,
    teacher_code: teacherCode,
    is_active: true,
    created_at: serverTimestamp()
  });
  return { id: docRef.id, class_no: classNo };
};

export const updateClass = async (classId, payload) => {
  const refDoc = doc(db, 'classes', String(classId));
  const updates = {};
  if (payload.className !== undefined || payload.class_name !== undefined) updates.class_name = payload.className ?? payload.class_name;
  if (payload.subject !== undefined) updates.subject = payload.subject;
  if (payload.grade !== undefined) updates.grade = payload.grade;
  if (payload.fee !== undefined) updates.fee = Number(payload.fee);
  if (payload.feeType !== undefined || payload.fee_type !== undefined) updates.fee_type = payload.feeType ?? payload.fee_type;
  if (payload.scheduleDays !== undefined || payload.schedule_days !== undefined) updates.schedule_days = payload.scheduleDays ?? payload.schedule_days;
  if (payload.scheduleTime !== undefined || payload.schedule_time !== undefined) updates.schedule_time = payload.scheduleTime ?? payload.schedule_time;
  if (payload.venue !== undefined) updates.venue = payload.venue;
  if (payload.description !== undefined) updates.description = payload.description;

  if (payload.teacherId) {
    const tSnap = await getDoc(doc(db, 'teachers', String(payload.teacherId)));
    if (tSnap.exists()) {
      updates.teacher_id = String(payload.teacherId);
      updates.teacher_name = tSnap.data().full_name || '';
      updates.teacher_uid = tSnap.data().user_uid || '';
    }
  }

  await updateDoc(refDoc, updates);

  // Sync changes to enrollments for this class
  const enrSnap = await getDocs(query(collection(db, 'enrollments'), where('class_id', '==', String(classId))));
  for (const d of enrSnap.docs) {
    const sync = {};
    if (updates.class_name !== undefined) sync.class_name = updates.class_name;
    if (updates.fee !== undefined) sync.fee = updates.fee;
    if (updates.fee_type !== undefined) sync.fee_type = updates.fee_type;
    if (updates.schedule_days !== undefined) sync.schedule_days = updates.schedule_days;
    if (updates.schedule_time !== undefined) sync.schedule_time = updates.schedule_time;
    if (Object.keys(sync).length) {
      await updateDoc(d.ref, sync);
    }
  }
};

export const deleteClass = async (classId) => {
  await deleteDoc(doc(db, 'classes', String(classId)));
};

export const requestEnrollment = async (classId, currentUser) => {
  const cSnap = await getDoc(doc(db, 'classes', String(classId)));
  if (!cSnap.exists()) throw new Error('Class not found');
  const classData = { id: cSnap.id, ...cSnap.data() };

  const student = await getMyStudentProfile(currentUser);
  const studentId = student?.id || currentUser?.student_id || currentUser?.uid || '';
  const regNo = student?.reg_no || currentUser?.username || '';
  const studentName = student?.full_name || currentUser?.full_name || 'Student';

  const existingSnap = await getDocs(query(collection(db, 'enrollments'), where('class_id', '==', String(classId))));
  const existing = existingSnap.docs
    .map(serializeDoc)
    .find(e => (String(e.student_id) === String(studentId) || (regNo && String(e.reg_no).toUpperCase() === String(regNo).toUpperCase())) && e.status !== 'rejected');

  if (existing) {
    return {
      id: existing.id,
      alreadyExists: true,
      message: existing.status === 'approved'
        ? `You are already enrolled in ${classData.class_name}!`
        : `Your request for ${classData.class_name} is already pending approval.`
    };
  }

  const docRef = await addDoc(collection(db, 'enrollments'), {
    class_id: String(classId),
    class_no: classData.class_no || '',
    class_name: classData.class_name || '',
    fee: Number(classData.fee || 0),
    fee_type: classData.fee_type || 'monthly',
    schedule_days: classData.schedule_days || '',
    schedule_time: classData.schedule_time || '',
    teacher_name: classData.teacher_name || 'Teacher',
    teacher_uid: classData.teacher_uid || '',
    student_id: String(studentId),
    student_uid: currentUser?.uid || student?.user_uid || '',
    full_name: studentName,
    student_name: studentName,
    reg_no: regNo,
    grade: student?.grade || '',
    phone: student?.phone || currentUser?.phone || '',
    status: 'pending',
    created_at: serverTimestamp()
  });

  await createNotification({
    title: 'New Class Enrollment Request',
    message: `${studentName} (${regNo}) requested to join ${classData.class_name}.`,
    link: '/teacher/students',
    target_role: ['teacher', 'super_admin', 'owner']
  });

  return { id: docRef.id, message: 'Enrollment requested! Sent to teacher for approval.' };
};

export const directEnrollStudentByTeacher = async ({ classId, studentId, regNo, qrText }, currentUser) => {
  if (!currentUser || currentUser.role !== 'teacher') {
    throw new Error('Only a teacher can add a student directly to a class without a request.');
  }

  const cSnap = await getDoc(doc(db, 'classes', String(classId)));
  if (!cSnap.exists()) throw new Error('Selected class not found.');
  const targetClass = { id: cSnap.id, ...cSnap.data() };

  const allStudents = await getStudents();
  const parsedQr = qrText ? parseStudentQrPayload(qrText) : { regNo: '' };
  const lookupReg = String(regNo || parsedQr.regNo || '').toUpperCase();

  const student = allStudents.find(
    s => (studentId && String(s.id) === String(studentId)) ||
         (lookupReg && String(s.reg_no || '').toUpperCase() === lookupReg)
  );
  if (!student) throw new Error('Student not found.');

  const existingSnap = await getDocs(query(collection(db, 'enrollments'), where('class_id', '==', String(classId))));
  const existing = existingSnap.docs
    .map(serializeDoc)
    .find(e => String(e.student_id) === String(student.id) || String(e.reg_no || '').toUpperCase() === String(student.reg_no || '').toUpperCase());

  if (existing) {
    if (existing.status === 'approved') {
      return {
        success: false,
        alreadyEnrolled: true,
        message: `${student.full_name} (${student.reg_no}) is already enrolled in ${targetClass.class_name}.`
      };
    }
    await updateDoc(doc(db, 'enrollments', existing.id), {
      status: 'approved',
      added_by_teacher: currentUser.full_name || 'Teacher'
    });
    return {
      success: true,
      message: `${student.full_name} added to ${targetClass.class_name}!`,
      enrollment: { ...existing, status: 'approved' }
    };
  }

  const payload = {
    class_id: String(targetClass.id),
    class_no: targetClass.class_no || '',
    class_name: targetClass.class_name || '',
    teacher_name: targetClass.teacher_name || currentUser.full_name || 'Teacher',
    teacher_uid: targetClass.teacher_uid || currentUser.uid || '',
    student_id: String(student.id),
    student_uid: student.user_uid || '',
    full_name: student.full_name || '',
    student_name: student.full_name || '',
    reg_no: student.reg_no || '',
    grade: student.grade || 'General',
    phone: student.phone || '',
    fee: Number(targetClass.fee || 0),
    fee_type: targetClass.fee_type || 'monthly',
    schedule_days: targetClass.schedule_days || '',
    schedule_time: targetClass.schedule_time || '',
    status: 'approved',
    added_by_teacher: currentUser.full_name || 'Teacher',
    created_at: serverTimestamp()
  };
  const docRef = await addDoc(collection(db, 'enrollments'), payload);

  await createNotification({
    title: 'Added to Tuition Class',
    message: `${currentUser.full_name || 'Your teacher'} added you directly to ${targetClass.class_name}.`,
    link: '/student/classes',
    target_role: ['student']
  });

  return {
    success: true,
    message: `${student.full_name} (${student.reg_no}) added to ${targetClass.class_name}!`,
    enrollment: { id: docRef.id, ...payload }
  };
};

export const getEnrollmentsByClass = async (classId) => {
  const q = query(collection(db, 'enrollments'), where('class_id', '==', String(classId)));
  const snap = await getDocs(q);
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const getAllEnrollments = async () => {
  const snap = await getDocs(collection(db, 'enrollments'));
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const getMyEnrollments = async (currentUser) => {
  const all = await getAllEnrollments();
  if (!currentUser) return all;

  if (currentUser.role === 'student') {
    const uname = String(currentUser.username || '').toUpperCase();
    return all.filter(
      e => (currentUser.uid && e.student_uid === currentUser.uid) ||
           (currentUser.student_id && String(e.student_id) === String(currentUser.student_id)) ||
           (uname && String(e.reg_no || '').toUpperCase() === uname)
    );
  }
  if (currentUser.role === 'teacher') {
    const myClasses = await getClasses(currentUser);
    const myClassIds = new Set(myClasses.map(c => String(c.id)));
    return all.filter(e => myClassIds.has(String(e.class_id)));
  }
  return all;
};

export const updateEnrollmentStatus = async (enrollmentId, status) => {
  const refDoc = doc(db, 'enrollments', String(enrollmentId));
  await updateDoc(refDoc, { status });
  if (status === 'approved') {
    const snap = await getDoc(refDoc);
    const e = snap.exists() ? snap.data() : null;
    if (e) {
      await createNotification({
        title: 'Class Enrollment Approved! 🎉',
        message: `Your enrollment request for ${e.class_name} has been approved by the teacher. You can now access all learning materials!`,
        link: '/student/classes',
        target_role: ['student']
      });
    }
  }
};

// ==========================================
// 7. ATTENDANCE (Present-only & QR Card Scan)
// ==========================================
export const markAttendanceBulk = async (classId, date, records, currentUser = null) => {
  const cSnap = await getDoc(doc(db, 'classes', String(classId)));
  const cls = cSnap.exists() ? { id: cSnap.id, ...cSnap.data() } : null;

  for (const r of records) {
    const docId = `${classId}_${r.studentId}_${date}`;
    const docRef = doc(db, 'attendance', docId);
    if (!r.status) {
      try {
        await deleteDoc(docRef);
      } catch {}
      continue;
    }
    await setDoc(docRef, {
      class_id: String(classId),
      class_no: cls?.class_no || '',
      class_name: cls?.class_name || '',
      student_id: String(r.studentId),
      ...(r.full_name ? { full_name: r.full_name } : {}),
      ...(r.reg_no ? { reg_no: r.reg_no } : {}),
      date,
      status: 'present',
      marked_via: r.marked_via || 'manual',
      marked_by: r.marked_by || currentUser?.full_name || '',
      marked_at: new Date().toISOString(),
      timestamp: serverTimestamp()
    }, { merge: true });
  }
};

export const scanQrAttendance = async ({ classId, date, qrText, markedBy }, currentUser = null) => {
  const { regNo, raw } = parseStudentQrPayload(qrText);
  if (!regNo && !raw) {
    return { success: false, scanStatus: 'invalid', message: 'Empty or unreadable QR code.' };
  }

  const allStudents = await getStudents();
  const student = allStudents.find(
    s => String(s.reg_no || '').toUpperCase() === regNo ||
         String(s.qr_code || '').toUpperCase() === raw.toUpperCase()
  );

  if (!student) {
    return {
      success: false,
      scanStatus: 'not_found',
      message: `No registered student found for code "${regNo || raw}".`,
      parsedCode: regNo || raw
    };
  }

  const classEnrollments = await getEnrollmentsByClass(classId);
  const enrollment = classEnrollments.find(
    e => String(e.student_id) === String(student.id) ||
         String(e.reg_no || '').toUpperCase() === String(student.reg_no || '').toUpperCase()
  );

  if (!enrollment) {
    return {
      success: false,
      scanStatus: 'not_enrolled',
      message: `${student.full_name} (${student.reg_no}) is not enrolled in the selected class.`,
      student
    };
  }

  if (enrollment.status !== 'approved') {
    return {
      success: false,
      scanStatus: `enrollment_${enrollment.status}`,
      message: `${student.full_name} (${student.reg_no}) enrollment status is "${enrollment.status}".`,
      student,
      enrollment
    };
  }

  const docId = `${classId}_${enrollment.student_id}_${date}`;
  const docRef = doc(db, 'attendance', docId);
  const existingSnap = await getDoc(docRef);
  const alreadyMarked = existingSnap.exists();

  const cSnap = await getDoc(doc(db, 'classes', String(classId)));
  const classInfo = cSnap.exists() ? { id: cSnap.id, ...cSnap.data() } : null;

  const recordData = {
    class_id: String(classId),
    class_no: classInfo?.class_no || enrollment.class_no || '',
    class_name: classInfo?.class_name || enrollment.class_name || '',
    student_id: String(enrollment.student_id),
    reg_no: student.reg_no,
    full_name: student.full_name,
    date,
    status: 'present',
    marked_via: 'qr',
    marked_by: markedBy || currentUser?.full_name || 'Scanner',
    marked_at: new Date().toISOString(),
    timestamp: serverTimestamp()
  };
  await setDoc(docRef, recordData, { merge: true });

  const feeType = classInfo?.fee_type || 'monthly';
  const isPerClass = feeType === 'per_class';
  const now = new Date();
  const currentMonth = now.toLocaleString('en-US', { month: 'long' });
  const currentYear = now.getFullYear();
  const allPayments = await getPayments();

  const matchesStudentAndClass = (p) =>
    String(p.class_id) === String(classId) &&
    (String(p.student_id) === String(student.id) || String(p.reg_no || '').toUpperCase() === String(student.reg_no || '').toUpperCase()) &&
    p.status === 'paid';

  const paymentPaidThisMonth = isPerClass
    ? allPayments.some(
        p => matchesStudentAndClass(p) &&
             (p.attendance_date === date || p.payment_date === date)
      )
    : allPayments.some(
        p => matchesStudentAndClass(p) &&
             String(p.month || '').toLowerCase() === currentMonth.toLowerCase() &&
             Number(p.year) === currentYear
      );

  return {
    success: true,
    scanStatus: alreadyMarked ? 'updated' : 'marked',
    alreadyMarked,
    student,
    enrollment,
    classInfo,
    attendance: { id: docId, ...recordData },
    feeType,
    paymentPaidThisMonth,
    monthName: isPerClass ? date : currentMonth
  };
};

export const getAttendanceByClassAndDate = async (classId, date) => {
  const q = query(collection(db, 'attendance'), where('class_id', '==', String(classId)), where('date', '==', date));
  const snap = await getDocs(q);
  return snap.docs.map(serializeDoc);
};

export const getAttendanceByStudent = async (studentId) => {
  const q = query(collection(db, 'attendance'), where('student_id', '==', String(studentId)));
  const snap = await getDocs(q);
  const records = snap.docs
    .map(serializeDoc)
    .sort((a, b) => {
      const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(b.marked_at || b.timestamp || '').localeCompare(String(a.marked_at || a.timestamp || ''));
    });

  const summaryMap = {};
  records.forEach(r => {
    const key = String(r.class_id);
    if (!summaryMap[key]) {
      summaryMap[key] = {
        class_no: r.class_no || '',
        class_name: r.class_name || 'Tuition Class',
        total_days: 0,
        present: 0
      };
    }
    summaryMap[key].total_days += 1;
    if (r.status === 'present') summaryMap[key].present += 1;
  });

  return { data: records, summary: Object.values(summaryMap) };
};

// ==========================================
// 8. PAYMENTS & FINANCIAL REPORTS
// ==========================================
export const recordPayment = async (data, currentUser = null) => {
  const receiptNo = 'RCP' + Date.now().toString().slice(-8);
  const today = getLocalDateString();

  let student = null;
  if (data.studentId) {
    student = await getStudentById(data.studentId);
  }
  if (!student && (data.regNo || data.reg_no)) {
    const all = await getStudents();
    const targetReg = String(data.regNo || data.reg_no).toUpperCase();
    student = all.find(s => String(s.reg_no || '').toUpperCase() === targetReg) || null;
  }

  let cls = null;
  if (data.classId) {
    const cSnap = await getDoc(doc(db, 'classes', String(data.classId)));
    if (cSnap.exists()) cls = { id: cSnap.id, ...cSnap.data() };
  }

  const feeType = cls?.fee_type || data.feeType || 'monthly';
  if (currentUser?.role === 'card_marker' && feeType !== 'per_class') {
    throw new Error('Card Markers can only mark daily payments for Per Class (per Day) batches.');
  }

  const effectiveDate = data.attendanceDate || data.paymentDate || today;
  const dateObj = new Date(effectiveDate);
  const derivedMonth = !Number.isNaN(dateObj.getTime())
    ? dateObj.toLocaleString('en-US', { month: 'long' })
    : new Date().toLocaleString('en-US', { month: 'long' });
  const derivedYear = !Number.isNaN(dateObj.getTime())
    ? dateObj.getFullYear()
    : new Date().getFullYear();

  const paymentDoc = {
    student_id: String(student?.id || data.studentId || ''),
    student_name: student?.full_name || data.studentName || data.student_name || 'Student',
    reg_no: student?.reg_no || data.regNo || data.reg_no || '',
    class_id: String(cls?.id || data.classId || ''),
    class_name: cls?.class_name || data.className || data.class_name || 'Tuition Class',
    fee_type: feeType,
    amount: Number(data.amount ?? cls?.fee ?? 0),
    month: data.month || derivedMonth,
    year: Number(data.year || derivedYear),
    payment_method: data.paymentMethod || data.payment_method || 'cash',
    notes: data.notes || '',
    attendance_date: effectiveDate,
    payment_date: effectiveDate,
    status: 'paid',
    receipt_no: receiptNo,
    created_at: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, 'payments'), paymentDoc);

  if (data.markPresent && paymentDoc.student_id && paymentDoc.class_id) {
    await markAttendanceBulk(
      paymentDoc.class_id,
      data.attendanceDate || today,
      [{
        studentId: paymentDoc.student_id,
        full_name: paymentDoc.student_name,
        reg_no: paymentDoc.reg_no,
        status: 'present',
        marked_via: data.markedVia || 'payment'
      }],
      currentUser
    );
  }

  await createNotification({
    title: 'Payment Received',
    message: `Payment of Rs. ${paymentDoc.amount} recorded for ${paymentDoc.student_name}. Receipt: ${receiptNo}.`,
    link: '/owner/payments',
    target_role: ['student', 'owner', 'super_admin']
  });

  return {
    id: docRef.id,
    receiptNo,
    payment: { id: docRef.id, ...paymentDoc },
    student,
    classInfo: cls
  };
};

export const getPayments = async () => {
  const snap = await getDocs(collection(db, 'payments'));
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const getPaymentsByStudent = async (studentId) => {
  const q = query(collection(db, 'payments'), where('student_id', '==', String(studentId)));
  const snap = await getDocs(q);
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

// ==========================================
// 9. LEARNING MATERIALS & FIREBASE STORAGE
// ==========================================
async function processAttachedMaterialFile(classId, file) {
  if (!file || typeof file === 'string') return {};

  const fileName = file.name || 'handout.pdf';
  const fileSize = Number(file.size || 0);
  const fileType = file.type || '';

  // For files <= 700 KB, try Storage briefly; if Storage isn't active on Spark plan, save inline in Firestore
  // For files > 700 KB, Firebase Storage is required (or use a Google Drive link)
  try {
    const storageName = `${Date.now()}_${fileName}`;
    const storageRef = ref(storage, `materials/${classId || 'general'}/${storageName}`);
    const uploadPromise = uploadBytes(storageRef, file).then((res) => getDownloadURL(res.ref));
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Storage upload timed out')), 5000)
    );
    const fileUrl = await Promise.race([uploadPromise, timeoutPromise]);
    return {
      file_name: fileName,
      file_url: fileUrl,
      file_size: fileSize,
      file_type: fileType
    };
  } catch (storageErr) {
    if (fileSize <= MAX_FIRESTORE_FILE_BYTES) {
      const dataUrl = await readFileAsDataUrl(file);
      return {
        file_name: fileName,
        file_data: dataUrl,
        file_size: fileSize,
        file_type: fileType
      };
    }
    throw new Error(
      'File is larger than 700 KB and Firebase Storage is not enabled. Compress the PDF under 700 KB or paste a Google Drive / Cloud PDF link.'
    );
  }
}

export const uploadLectureMaterial = async (classId, title, description, fileOrPayload, teacherName) => {
  const isOpts = fileOrPayload && typeof fileOrPayload === 'object' && !(fileOrPayload instanceof File);
  const attachedFile = isOpts ? fileOrPayload.file : (fileOrPayload instanceof File ? fileOrPayload : null);
  const customFileUrl = isOpts ? (fileOrPayload.fileUrl || '') : '';
  const customFileName = isOpts
    ? (fileOrPayload.fileName || '')
    : (typeof fileOrPayload === 'string' ? fileOrPayload : '');

  let fileMeta = {};
  if (attachedFile) {
    fileMeta = await processAttachedMaterialFile(classId, attachedFile);
  }

  const finalFileName =
    fileMeta.file_name ||
    customFileName ||
    (customFileUrl ? 'cloud_document.pdf' : 'handout.pdf');

  let className = 'Tuition Class';
  if (classId) {
    const cSnap = await getDoc(doc(db, 'classes', String(classId)));
    if (cSnap.exists()) className = cSnap.data().class_name || className;
  }

  const docRef = await addDoc(collection(db, 'materials'), {
    class_id: String(classId),
    class_name: className,
    title: title || 'Lesson Handout',
    description: description || '',
    file_name: finalFileName,
    file_url: fileMeta.file_url || customFileUrl || '',
    ...(fileMeta.file_data ? { file_data: fileMeta.file_data } : {}),
    ...(fileMeta.file_size ? { file_size: fileMeta.file_size } : {}),
    ...(fileMeta.file_type ? { file_type: fileMeta.file_type } : {}),
    teacher_name: teacherName || 'Teacher',
    created_at: serverTimestamp()
  });

  await createNotification({
    title: '📚 New Learning Material Uploaded',
    message: `${teacherName || 'Teacher'} uploaded "${title}" for ${className}.`,
    link: '/student/materials',
    target_role: ['student'],
    class_id: String(classId),
    class_name: className
  });

  return docRef.id;
};

export const getMaterials = async (classId = null) => {
  const colRef = collection(db, 'materials');
  const q = classId ? query(colRef, where('class_id', '==', String(classId))) : colRef;
  const snap = await getDocs(q);
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const getMaterialsByClass = async (classId) => getMaterials(classId);

export const updateMaterial = async (materialId, payload) => {
  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title;
  if (payload.description !== undefined) updates.description = payload.description;
  if (payload.fileName !== undefined) updates.file_name = payload.fileName;
  if (payload.fileUrl !== undefined) updates.file_url = payload.fileUrl;
  if (payload.classId) {
    updates.class_id = String(payload.classId);
    const cSnap = await getDoc(doc(db, 'classes', String(payload.classId)));
    if (cSnap.exists()) updates.class_name = cSnap.data().class_name || '';
  }
  if (payload.file instanceof File) {
    const fileMeta = await processAttachedMaterialFile(payload.classId || 'general', payload.file);
    Object.assign(updates, fileMeta);
  }
  await updateDoc(doc(db, 'materials', String(materialId)), updates);
};

export const deleteMaterial = async (materialId) => {
  await deleteDoc(doc(db, 'materials', String(materialId)));
};

// ==========================================
// 10. WORK PLANS
// ==========================================
export const getWorkPlansByClass = async (classId) => {
  const q = query(collection(db, 'work_plans'), where('class_id', '==', String(classId)));
  const snap = await getDocs(q);
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const createWorkPlan = async (payload) => {
  const docRef = await addDoc(collection(db, 'work_plans'), {
    class_id: String(payload.classId || payload.class_id || ''),
    title: payload.title || '',
    description: payload.description || '',
    week_start: payload.weekStart || payload.week_start || '',
    week_end: payload.weekEnd || payload.week_end || '',
    created_at: serverTimestamp()
  });
  return docRef.id;
};

export const deleteWorkPlan = async (planId) => {
  await deleteDoc(doc(db, 'work_plans', String(planId)));
};

// ==========================================
// 11. Q&A DISCUSSIONS
// ==========================================
export const getQuestionsByClass = async (classId) => {
  const q = query(collection(db, 'qna_questions'), where('class_id', '==', String(classId)));
  const snap = await getDocs(q);
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const postQuestion = async (classId, title, body, user) => {
  const docRef = await addDoc(collection(db, 'qna_questions'), {
    class_id: String(classId),
    title,
    body,
    author_name: user?.full_name || 'Student',
    author_role: user?.role || 'student',
    author_uid: user?.uid || '',
    answers: [],
    created_at: serverTimestamp()
  });

  await createNotification({
    title: 'New Question in Q&A Discussion',
    message: `A student posted: "${title}".`,
    link: '/teacher/qna',
    target_role: ['teacher', 'student']
  });

  return docRef;
};

export const postAnswer = async (questionId, answerText, user) => {
  const qRef = doc(db, 'qna_questions', String(questionId));
  const qSnap = await getDoc(qRef);
  const existingAnswers = qSnap.data()?.answers || [];

  const newAns = {
    id: 'ans_' + Date.now(),
    answer: answerText,
    author_name: user?.full_name || 'Teacher',
    author_role: user?.role || 'teacher',
    is_best_answer: false,
    created_at: new Date().toISOString()
  };

  await updateDoc(qRef, {
    answers: [...existingAnswers, newAns]
  });
};

export const markBestAnswer = async (answerId) => {
  const snap = await getDocs(collection(db, 'qna_questions'));
  for (const d of snap.docs) {
    const answers = d.data().answers || [];
    if (answers.some(a => String(a.id) === String(answerId))) {
      const updated = answers.map(a => ({
        ...a,
        is_best_answer: String(a.id) === String(answerId)
      }));
      await updateDoc(d.ref, { answers: updated });
      break;
    }
  }
};

// ==========================================
// 12. ANNOUNCEMENTS & NOTIFICATIONS
// ==========================================
export const getAnnouncements = async (currentUser = null) => {
  const snap = await getDocs(collection(db, 'announcements'));
  const all = sortByCreatedDesc(snap.docs.map(serializeDoc));

  if (!currentUser || currentUser.role === 'super_admin' || currentUser.role === 'owner') {
    return all;
  }

  if (currentUser.role === 'student') {
    const myEnrollments = await getMyEnrollments(currentUser);
    const enrolledClassIds = new Set(
      myEnrollments
        .filter(e => e.status === 'approved')
        .map(e => String(e.class_id))
    );
    return all.filter(a => {
      const roleAllowed = !a.target_role || a.target_role === 'all' || a.target_role === 'student';
      if (!roleAllowed) return false;
      if (Array.isArray(a.target_class_ids) && a.target_class_ids.length > 0) {
        return a.target_class_ids.some(cid => enrolledClassIds.has(String(cid)));
      }
      if (a.class_id) {
        return enrolledClassIds.has(String(a.class_id));
      }
      if (a.scope === 'teacher_all_classes') {
        return false;
      }
      return true;
    });
  }

  if (currentUser.role === 'teacher') {
    const myClasses = await getClasses(currentUser);
    const myClassIds = new Set(myClasses.map(c => String(c.id)));
    return all.filter(a => {
      if (currentUser.uid && a.author_uid === currentUser.uid) return true;
      if (Array.isArray(a.target_class_ids) && a.target_class_ids.length > 0) {
        return a.target_class_ids.some(cid => myClassIds.has(String(cid)));
      }
      if (a.class_id) {
        return myClassIds.has(String(a.class_id));
      }
      if (a.scope === 'teacher_all_classes') {
        return false;
      }
      return !a.target_role || a.target_role === 'all' || a.target_role === 'teacher';
    });
  }

  return all.filter(a => !a.class_id && a.scope !== 'teacher_all_classes' && (!a.target_role || a.target_role === 'all'));
};

export const createAnnouncement = async (payloadOrTitle, contentArg, targetRoleArg, userArg) => {
  const isObj = typeof payloadOrTitle === 'object' && payloadOrTitle !== null;
  const title = isObj ? payloadOrTitle.title : payloadOrTitle;
  const content = isObj ? payloadOrTitle.content : contentArg;
  const rawClassId = isObj ? (payloadOrTitle.classId || payloadOrTitle.class_id || '') : '';
  const classId = rawClassId === 'all_my' ? '' : rawClassId;
  const requestedRole = isObj ? payloadOrTitle.targetRole : targetRoleArg;
  const user = isObj ? contentArg : userArg;
  const isTeacherAuthor = user?.role === 'teacher';

  let classInfo = null;
  let targetClassIds = [];
  let scope = 'institute';
  let displayClassName = '';
  let displayClassNo = '';

  if (classId) {
    const cSnap = await getDoc(doc(db, 'classes', String(classId)));
    if (cSnap.exists()) {
      classInfo = { id: cSnap.id, ...cSnap.data() };
    }
    targetClassIds = [String(classId)];
    scope = 'single_class';
    displayClassName = classInfo?.class_name || (isObj ? payloadOrTitle.className || '' : '');
    displayClassNo = classInfo?.class_no || (isObj ? payloadOrTitle.classNo || '' : '');
  } else if (isTeacherAuthor) {
    const myClasses = await getClasses(user);
    if (myClasses.length === 0) {
      throw new Error('You do not have any classes yet. Please create a class before sending an announcement.');
    }
    targetClassIds = myClasses.map(c => String(c.id));
    scope = 'teacher_all_classes';
    displayClassName = `All My Classes (${myClasses.length})`;
  }

  const finalTargetRole = targetClassIds.length > 0 ? 'student' : (requestedRole || 'all');

  let targetStudentIds = [];
  let targetStudentUids = [];
  if (targetClassIds.length > 0) {
    const allEnrollments = await getAllEnrollments();
    const idSet = new Set(targetClassIds.map(String));
    const approved = allEnrollments.filter(
      e => idSet.has(String(e.class_id)) && e.status === 'approved'
    );
    targetStudentIds = [...new Set(approved.map(e => String(e.student_id)).filter(Boolean))];
    targetStudentUids = [...new Set(approved.map(e => String(e.student_uid)).filter(Boolean))];
  }

  const docRef = await addDoc(collection(db, 'announcements'), {
    title,
    content,
    target_role: finalTargetRole,
    scope,
    class_id: classId ? String(classId) : '',
    class_no: displayClassNo,
    class_name: displayClassName,
    target_class_ids: targetClassIds,
    author_name: user?.full_name || 'Admin',
    author_uid: user?.uid || '',
    posted_at: new Date().toISOString(),
    created_at: serverTimestamp()
  });

  await createNotification({
    title: classInfo
      ? `📢 ${classInfo.class_name}: ${title}`
      : scope === 'teacher_all_classes'
        ? `📢 ${user?.full_name || 'Teacher'}: ${title}`
        : `📢 ${title}`,
    message: classInfo
      ? `${user?.full_name || 'Teacher'} posted a notice for ${classInfo.class_name}.`
      : scope === 'teacher_all_classes'
        ? `${user?.full_name || 'Teacher'} posted a notice for all enrolled students in their classes.`
        : content?.slice(0, 100) || title,
    link: '/announcements',
    target_role: targetClassIds.length > 0 ? ['student'] : [finalTargetRole],
    class_id: classId ? String(classId) : '',
    class_name: displayClassName,
    target_class_ids: targetClassIds,
    target_student_ids: targetStudentIds,
    target_student_uids: targetStudentUids
  });

  return docRef;
};

export const deleteAnnouncement = async (id) => {
  await deleteDoc(doc(db, 'announcements', String(id)));
};

export const getNotifications = async () => {
  const snap = await getDocs(collection(db, 'notifications'));
  return sortByCreatedDesc(snap.docs.map(serializeDoc));
};

export const createNotification = async ({
  title,
  message,
  link = '/',
  target_role = ['all'],
  class_id = '',
  class_name = '',
  target_class_ids = [],
  target_student_ids = [],
  target_student_uids = []
}) => {
  try {
    await addDoc(collection(db, 'notifications'), {
      title,
      message,
      time: 'Just now',
      unread: true,
      link,
      target_role,
      ...(class_id ? { class_id: String(class_id), class_name } : {}),
      ...(target_class_ids.length ? { target_class_ids, class_name } : {}),
      ...(target_student_ids.length ? { target_student_ids } : {}),
      ...(target_student_uids.length ? { target_student_uids } : {}),
      created_at: serverTimestamp()
    });
  } catch {}
};

export const markNotificationRead = async (id) => {
  await updateDoc(doc(db, 'notifications', String(id)), { unread: false });
};

export const markAllNotificationsRead = async () => {
  const snap = await getDocs(collection(db, 'notifications'));
  for (const d of snap.docs) {
    if (d.data().unread) {
      await updateDoc(d.ref, { unread: false });
    }
  }
};

export const deleteNotification = async (id) => {
  await deleteDoc(doc(db, 'notifications', String(id)));
};

export const clearAllNotifications = async () => {
  const snap = await getDocs(collection(db, 'notifications'));
  for (const d of snap.docs) {
    await deleteDoc(d.ref);
  }
};

// ==========================================
// 13. HOMEPAGE ADS & STUDENT REVIEWS
// ==========================================
export const getHomepageAds = async (activeOnly = false) => {
  const snap = await getDocs(collection(db, 'homepage_ads'));
  const all = sortByCreatedDesc(snap.docs.map(serializeDoc));
  return activeOnly ? all.filter(a => a.is_active !== false) : all;
};

export const createHomepageAd = async (payload) => {
  const docRef = await addDoc(collection(db, 'homepage_ads'), {
    ...payload,
    is_active: payload.is_active !== false,
    created_at: serverTimestamp()
  });
  return { id: docRef.id, ...payload, is_active: payload.is_active !== false };
};

export const updateHomepageAd = async (id, payload) => {
  await updateDoc(doc(db, 'homepage_ads', String(id)), payload);
};

export const deleteHomepageAd = async (id) => {
  await deleteDoc(doc(db, 'homepage_ads', String(id)));
};

export const getReviews = async (approvedOnly = false) => {
  const snap = await getDocs(collection(db, 'reviews'));
  const all = sortByCreatedDesc(snap.docs.map(serializeDoc));
  return approvedOnly ? all.filter(r => r.status === 'approved') : all;
};

export const submitReview = async (payload) => {
  const docData = {
    name: payload.name || 'Anonymous Student',
    grade: payload.grade || 'A/L Student',
    stars: Number(payload.stars || 5),
    text: payload.text || '',
    status: 'pending',
    created_at: new Date().toISOString().split('T')[0]
  };
  const docRef = await addDoc(collection(db, 'reviews'), docData);

  await createNotification({
    title: '🌟 New Student Review Submitted',
    message: `${docData.name} (${docData.grade}) submitted a ${docData.stars}-star review.`,
    link: '/owner/reviews',
    target_role: ['owner', 'super_admin']
  });

  return { id: docRef.id, ...docData };
};

export const updateReviewStatus = async (id, status) => {
  await updateDoc(doc(db, 'reviews', String(id)), { status });
};

export const deleteReview = async (id) => {
  await deleteDoc(doc(db, 'reviews', String(id)));
};

// ==========================================
// 14. DASHBOARD & ANALYTICS REPORTS
// ==========================================
export const getDashboardStats = async () => {
  const [students, teachers, classes, markers, payments, attendanceSnap] = await Promise.all([
    getStudents(),
    getTeachers(),
    getClasses(),
    getCardMarkers(),
    getPayments(),
    getDocs(collection(db, 'attendance'))
  ]);

  const today = getLocalDateString();
  const now = new Date();
  const currentMonth = now.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  const currentYear = now.getFullYear();

  const monthlyIncome = payments
    .filter(p => String(p.month || '').toLowerCase() === currentMonth && Number(p.year) === currentYear)
    .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

  const studentById = new Map(students.map(s => [String(s.id), s]));
  const todayAttendanceList = attendanceSnap.docs
    .map(d => serializeDoc(d))
    .filter(a => a.date === today && a.status === 'present')
    .map(a => {
      const stu = studentById.get(String(a.student_id));
      return {
        ...a,
        full_name: a.full_name || stu?.full_name || 'Student',
        reg_no: a.reg_no || stu?.reg_no || ''
      };
    })
    .sort((a, b) => String(b.marked_at || '').localeCompare(String(a.marked_at || '')));

  const todayAttendance = todayAttendanceList.length;

  // Build real 6-month revenue trend from Firestore payments
  const monthFullNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthShortNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueTrend = [];
  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const mIdx = d.getMonth();
    const yr = d.getFullYear();
    const mName = monthFullNames[mIdx].toLowerCase();
    const income = payments
      .filter(p => String(p.month || '').toLowerCase() === mName && Number(p.year) === yr)
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    revenueTrend.push({
      month: monthShortNames[mIdx],
      income
    });
  }

  return {
    totalStudents: students.length,
    totalTeachers: teachers.length,
    totalClasses: classes.length,
    totalCardMarkers: markers.length,
    monthlyIncome,
    todayAttendance,
    todayAttendanceList: todayAttendanceList.slice(0, 8),
    revenueTrend,
    recentPending: students.filter(s => s.status === 'pending')
  };
};

export const getFinancialReport = async () => {
  const payments = await getPayments();
  const today = getLocalDateString();
  const now = new Date();
  const currentMonth = now.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  const currentYear = now.getFullYear();

  const monthNames = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  const byMonthMap = {};

  let daily = 0;
  let monthly = 0;
  let annual = 0;

  payments.forEach(p => {
    const amt = Number(p.amount || 0);
    if (p.payment_date === today) daily += amt;
    if (Number(p.year) === currentYear) {
      annual += amt;
      if (String(p.month || '').toLowerCase() === currentMonth) monthly += amt;
    }
    const mIdx = monthNames.indexOf(String(p.month || '').toLowerCase()) + 1;
    if (mIdx > 0) {
      byMonthMap[mIdx] = (byMonthMap[mIdx] || 0) + amt;
    }
  });

  const byMonth = Object.keys(byMonthMap)
    .sort((a, b) => Number(a) - Number(b))
    .map(m => ({ month: Number(m), total: byMonthMap[m] }));

  return { daily, monthly, annual, byMonth };
};

export const getAttendanceSummaryReport = async () => {
  const [classes, attSnap] = await Promise.all([
    getClasses(),
    getDocs(collection(db, 'attendance'))
  ]);
  const allAtt = attSnap.docs.map(d => d.data());

  const today = getLocalDateString();
  return classes.map(cls => {
    const recs = allAtt.filter(a => String(a.class_id) === String(cls.id) && a.status === 'present');
    const todayPresent = recs.filter(r => r.date === today).length;
    return {
      class_no: cls.class_no,
      class_name: cls.class_name,
      total_records: recs.length,
      present: recs.length,
      today_present: todayPresent
    };
  });
};
