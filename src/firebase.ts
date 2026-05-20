import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  query, 
  orderBy,
  getDoc,
  writeBatch
} from 'firebase/firestore';
import { Student, Conversation, ClassInfo, ActivityItem, GradeItem, MedicalCertificate, Message } from './types';
import { mockStudents, mockGradesByStudent, mockCertificatesByStudent, mockConversations, mockAssignedClasses, mockRecentActivity } from './mockData';

// Import our provisioned config
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

/**
 * Perform Google Sign-In using Firebase Auth
 */
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Erro de login com Google:', error);
    throw error;
  }
}

/**
 * Sign out current user
 */
export async function logoutCurrentSession() {
  await signOut(auth);
}

/**
 * Seeds mock data to firestore if collections are empty.
 * This guarantees any new database is initialized instantly with the full experience.
 */
export async function seedInitialMockDataLocally() {
  try {
    // 1. Seed students
    const studentsRef = collection(db, 'students');
    const studentSnapshot = await getDocs(studentsRef);
    if (studentSnapshot.empty) {
      console.log('Populando banco de dados com dados iniciais...');
      for (const student of mockStudents) {
        await setDoc(doc(db, 'students', student.id), student);
        
        // Seed grades for student
        const grades = mockGradesByStudent[student.id] || [];
        for (let i = 0; i < grades.length; i++) {
          await setDoc(doc(db, `students/${student.id}/grades`, `grade_${i}`), grades[i]);
        }

        // Seed certificates for student
        const certs = mockCertificatesByStudent[student.id] || [];
        for (const cert of certs) {
          await setDoc(doc(db, `students/${student.id}/certificates`, cert.id), cert);
        }
      }

      // Seed assigned classes
      for (const classInfo of mockAssignedClasses) {
        await setDoc(doc(db, 'classes', classInfo.id), classInfo);
      }

      // Seed activities
      for (const act of mockRecentActivity) {
        await setDoc(doc(db, 'broadcasts', act.id), act);
      }

      // Seed conversations and their messages
      for (const conv of mockConversations) {
        const { messages, ...meta } = conv;
        await setDoc(doc(db, 'chats', conv.id), meta);
        for (const msg of messages) {
          await setDoc(doc(db, `chats/${conv.id}/messages`, msg.id), msg);
        }
      }
      console.log('Semeadura do Firestore finalizada com sucesso!');
    }
  } catch (err) {
    console.error('Seeding erro:', err);
  }
}

/**
 * Handle Firestore real-time subscriptions with callbacks so standard views update automatically
 */
export function subscribeToStudents(onUpdate: (students: Student[]) => void) {
  return onSnapshot(collection(db, 'students'), (snap) => {
    const students: Student[] = [];
    snap.forEach((d) => {
      students.push({ id: d.id, ...d.data() } as Student);
    });
    // Fallback if empty
    if (students.length === 0) {
      onUpdate(mockStudents);
    } else {
      onUpdate(students);
    }
  });
}

export function subscribeToGrades(studentId: string, onUpdate: (grades: GradeItem[]) => void) {
  return onSnapshot(collection(db, `students/${studentId}/grades`), (snap) => {
    const grades: GradeItem[] = [];
    snap.forEach((d) => {
      grades.push(d.data() as GradeItem);
    });
    if (grades.length === 0) {
      onUpdate(mockGradesByStudent[studentId] || []);
    } else {
      onUpdate(grades);
    }
  });
}

export function subscribeToCertificates(studentId: string, onUpdate: (certs: MedicalCertificate[]) => void) {
  return onSnapshot(collection(db, `students/${studentId}/certificates`), (snap) => {
    const certs: MedicalCertificate[] = [];
    snap.forEach((d) => {
      certs.push({ id: d.id, ...d.data() } as MedicalCertificate);
    });
    if (certs.length === 0) {
      onUpdate(mockCertificatesByStudent[studentId] || []);
    } else {
      onUpdate(certs);
    }
  });
}

export async function uploadCertificateToFirebase(studentId: string, cert: MedicalCertificate) {
  await setDoc(doc(db, `students/${studentId}/certificates`, cert.id), cert);
}

export function subscribeToBroadcasts(onUpdate: (acts: ActivityItem[]) => void) {
  return onSnapshot(collection(db, 'broadcasts'), (snap) => {
    const acts: ActivityItem[] = [];
    snap.forEach((d) => {
      acts.push({ id: d.id, ...d.data() } as ActivityItem);
    });
    if (acts.length === 0) {
      onUpdate(mockRecentActivity);
    } else {
      onUpdate(acts);
    }
  });
}

export async function publishBroadcastToFirebase(act: ActivityItem) {
  await setDoc(doc(db, 'broadcasts', act.id), act);
}

export function subscribeToChats(onUpdate: (chats: Conversation[]) => void) {
  return onSnapshot(collection(db, 'chats'), async (snap) => {
    const chats: Conversation[] = [];
    for (const d of snap.docs) {
      const meta = d.data();
      // Fetch subcollection messages for initial render or simple tracking
      const msgsSnap = await getDocs(query(collection(db, `chats/${d.id}/messages`), orderBy('id')));
      const messages: Message[] = [];
      msgsSnap.forEach((m) => {
        messages.push(m.data() as Message);
      });
      chats.push({
        id: d.id,
        name: meta.name,
        role: meta.role,
        subject: meta.subject,
        avatarUrl: meta.avatarUrl,
        lastMessage: meta.lastMessage,
        time: meta.time,
        online: meta.online,
        active: meta.active,
        messages
      });
    }
    if (chats.length === 0) {
      onUpdate(mockConversations);
    } else {
      onUpdate(chats);
    }
  });
}

export async function sendChatMessage(chatId: string, msg: Message) {
  // Add message to messages subcollection
  await setDoc(doc(db, `chats/${chatId}/messages`, msg.id), msg);
  // Update parent chat last message metadata
  await updateDoc(doc(db, 'chats', chatId), {
    lastMessage: msg.text,
    time: msg.time
  });
}

/**
 * Subscribe directly to messages of a single conversation
 */
export function subscribeToMessages(chatId: string, onUpdate: (messages: Message[]) => void) {
  return onSnapshot(collection(db, `chats/${chatId}/messages`), (snap) => {
    const messages: Message[] = [];
    snap.forEach((d) => {
      messages.push({ id: d.id, ...d.data() } as Message);
    });
    // Sort chronologically using id or timestamp
    messages.sort((a, b) => a.id.localeCompare(b.id));
    onUpdate(messages);
  });
}

/**
 * Updates a student grade on Firestore real-time database
 */
export async function updateStudentGradesInFirebase(studentId: string, discipline: string, gradeData: Partial<GradeItem>) {
  const gradesRef = collection(db, `students/${studentId}/grades`);
  const snap = await getDocs(gradesRef);
  let docId = '';
  snap.forEach((d) => {
    if (d.data().discipline === discipline) {
      docId = d.id;
    }
  });

  const finalMedia = (gradeData.n1 !== undefined && gradeData.n2 !== undefined) 
    ? (gradeData.n1 + gradeData.n2) / 2 
    : undefined;

  const finalStatus = finalMedia !== undefined 
    ? (finalMedia >= 6 ? 'APROVADO' : 'RECUPERAÇÃO') 
    : undefined;

  const updatePayload = {
    ...gradeData,
    ...(finalMedia !== undefined ? { media: finalMedia } : {}),
    ...(finalStatus !== undefined ? { status: finalStatus } : {})
  };

  if (docId) {
    await updateDoc(doc(db, `students/${studentId}/grades`, docId), updatePayload);
  } else {
    const defaultData: GradeItem = {
      discipline,
      n1: gradeData.n1 || 0,
      n2: gradeData.n2 || 0,
      media: finalMedia || 0,
      faltas: gradeData.faltas || 0,
      status: finalStatus || 'APROVADO'
    };
    await setDoc(doc(db, `students/${studentId}/grades`, `grade_${Date.now()}`), defaultData);
  }
}

/**
 * Updates status of submitted medical certificates (e.g., homologating)
 */
export async function updateCertificateStatusInFirebase(studentId: string, certificateId: string, status: 'Homologado' | 'Processando') {
  await updateDoc(doc(db, `students/${studentId}/certificates`, certificateId), { status });
}

