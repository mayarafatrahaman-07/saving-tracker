// Google sign-in and storage. Built into cloud.js with: npx esbuild cloud.src.js --bundle --minify --format=esm --outfile=cloud.js
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup, signOut, deleteUser, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, runTransaction, deleteDoc, serverTimestamp } from 'firebase/firestore/lite';
import { getFirestore as liveStore, doc as liveDoc, onSnapshot } from 'firebase/firestore';

// This config is public by design. Access is controlled by firestore.rules.
const app = initializeApp({
  apiKey: 'AIzaSyABpoc8NqR0o3eo8OS8-Y77AF1tNKFI6hY',
  authDomain: 'saving-tracker-51a9c.firebaseapp.com',
  projectId: 'saving-tracker-51a9c',
  appId: '1:430904484932:web:567ba5b66866ae63450811'
});
const auth = getAuth(app), db = getFirestore(app), mine = () => doc(db, 'users', auth.currentUser.uid);
const google = () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };

export const watch = cb => onAuthStateChanged(auth, u => cb(u && { uid: u.uid, name: u.displayName, email: u.email }));
export const signIn = () => signInWithPopup(auth, google());
export const leave = () => signOut(auth);
// decide(remote or null) returns the data to store, or null to store nothing
export const update = (uid, decide) => {
  if (auth.currentUser?.uid !== uid) throw Object.assign(new Error('signed out'), { code: 'signed-out' });
  return runTransaction(db, async t => {
    const s = await t.get(mine()), next = decide(s.exists() ? s.data() : null);
    if (next) t.set(mine(), { ...next, updatedAt: serverTimestamp() });
  });
};
// Calls cb(data or null) whenever the stored copy changes on any device. Returns a stop function.
export const listen = (uid, cb) => onSnapshot(liveDoc(liveStore(app), 'users', uid), s => cb(s.exists() ? s.data({ serverTimestamps: 'none' }) : null), () => {});
export const erase = async () => { await reauthenticateWithPopup(auth.currentUser, google()); await deleteDoc(mine()); await deleteUser(auth.currentUser); };
