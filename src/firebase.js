import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDdSclpEizbVv5T-LURkkFnb-lRXctBblE',
  authDomain: 'nosso-lar-hub.firebaseapp.com',
  projectId: 'nosso-lar-hub',
  storageBucket: 'nosso-lar-hub.firebasestorage.app',
  messagingSenderId: '365426890855',
  appId: '1:365426890855:web:1228bdd33ffb05bb9a5cc2',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
