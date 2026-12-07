import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore, initializeFirestore, persistentLocalCache, persistentSingleTabManager } from 'firebase/firestore'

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
let firestore
try {
  firestore = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentSingleTabManager() }),
  })
} catch (error) {
  console.warn('Persistência offline do Firestore indisponível neste navegador:', error)
  firestore = getFirestore(app)
}
export const db = firestore
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })
