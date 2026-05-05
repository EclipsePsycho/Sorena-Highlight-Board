import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  updatePassword,
  getAuth,
  deleteUser
} from 'firebase/auth';
import { initializeApp, deleteApp } from 'firebase/app';
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp, 
  query, 
  collection, 
  limit, 
  getDocs, 
  updateDoc,
  deleteDoc 
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { User } from '../types';
import { calculateLevel } from '../utils/progression';
import firebaseConfig from '../../firebase-applet-config.json';

const DOMAIN = 'sorena.local';

export function convertToEmail(employeeId: string): string {
  return `${employeeId.toLowerCase()}@${DOMAIN}`;
}

export async function loginWithEmployeeId(employeeId: string, password: string) {
  const email = convertToEmail(employeeId);
  const isAdminRequest = (id: string) => ['velcior', 'velcior.admin', 'admin.sorena', 'sorena.admin'].includes(id.toLowerCase());
  const MASTER_PWD = '1998sh0203';

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    
    // Ensure Firestore profile exists for admin
    if (isAdminRequest(employeeId)) {
      const profile = await getUserProfile(userCredential.user.uid);
      if (!profile) {
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          firstName: 'Shahriyar',
          lastName: 'Asiyan',
          employeeId: employeeId.toLowerCase(),
          email: email,
          isAdmin: true,
          avatar: '👤',
          createdAt: serverTimestamp() as any
        }, { merge: true });
      }
    }
    
    return userCredential;
  } catch (error: any) {
    // If it's a network error, don't try to seed (it will fail anyway)
    if (error.code === 'auth/network-request-failed') {
      throw new Error('خطای شبکه: لطفاً اتصال اینترنت خود را بررسی کنید');
    }

    // Auto-seed logic for master admins
    if (isAdminRequest(employeeId) && password === MASTER_PWD) {
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
        try {
          return await registerEmployee(employeeId, password, 'Shahriyar', 'Asiyan', true);
        } catch (regError: any) {
          if (regError.message.includes('قبلاً ثبت شده است')) {
            throw new Error('این حساب مدیر وجود دارد اما رمز عبور وارد شده با رمز عبور سیستمی متفاوت است.');
          }
          console.error("Admin auto-seed failed", regError);
        }
      }
    }

    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
      throw new Error('شناسه کاربری یا رمز عبور اشتباه است');
    }
    throw error;
  }
}

export async function registerEmployee(
  employeeId: string, 
  password: string, 
  firstName: string, 
  lastName: string, 
  isAdmin: boolean = false,
  department: string = ''
) {
  const email = convertToEmail(employeeId);
  const tempAppName = `temp-reg-${Date.now()}`;
  const tempApp = initializeApp(firebaseConfig, tempAppName);
  const tempAuth = getAuth(tempApp);

  try {
    const userCredential = await createUserWithEmailAndPassword(tempAuth, email, password);
    const uid = userCredential.user.uid;

    const userData = {
      firstName,
      lastName,
      employeeId: employeeId.toLowerCase(),
      email,
      department,
      isAdmin,
      avatar: '👤',
      xp: 0,
      level: 1,
      createdAt: serverTimestamp() as any
    };

    await setDoc(doc(db, 'users', uid), userData, { merge: true });
    await deleteApp(tempApp);
    return uid;
  } catch (error: any) {
    if (tempApp) await deleteApp(tempApp);
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('این شناسه پرسنلی قبلاً ثبت شده است.');
    }
    throw error;
  }
}

export async function updateEmployee(
  uid: string,
  data: Partial<User>
) {
  const docRef = doc(db, 'users', uid);
  await setDoc(docRef, data, { merge: true });
}

export async function addXPToUser(uid: string, amount: number) {
  const profile = await getUserProfile(uid);
  if (!profile) return;

  const newXP = (profile.xp || 0) + amount;
  const levelData = calculateLevel(newXP);
  
  await updateEmployee(uid, {
    xp: newXP,
    level: levelData.level
  });
}

export async function deleteEmployee(uid: string) {
  const docRef = doc(db, 'users', uid);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Deletion failed in service:", error);
    throw error;
  }
}

export async function getUserProfile(uid: string): Promise<User | null> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return { 
      id: docSnap.id, 
      xp: 0, 
      level: 1, 
      ...data 
    } as User;
  }
  return null;
}

export async function logout() {
  return await signOut(auth);
}

export async function changeUserPassword(password: string) {
  if (auth.currentUser) {
    return await updatePassword(auth.currentUser, password);
  }
  throw new Error('کاربری وارد نشده است');
}
