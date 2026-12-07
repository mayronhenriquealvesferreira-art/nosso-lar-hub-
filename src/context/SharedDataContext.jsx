import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'

const SharedDataContext = createContext(null)
const sharedDocument = doc(db, 'casais', 'nosso-lar')
const fields = {
  'nosso-lar-hub:folders:v1': 'folders',
  'nosso-lar-hub:accounts:v1': 'accounts',
  'nosso-lar-hub:city:v1': 'city',
  'nosso-lar-hub:care-tasks:v1': 'careTasks',
  'nosso-lar-hub:trips:v1': 'trips',
  'nosso-lar-hub:wishes:v1': 'wishes',
  'nosso-lar-hub:christmas:v1': 'christmas',
}
const localKeys = Object.keys(fields)
const remoteFields = Object.values(fields)

export function SharedDataProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [data, setData] = useState({})
  const [dataReady, setDataReady] = useState(false)
  const [error, setError] = useState('')
  const dataRef = useRef({})

  useEffect(() => onAuthStateChanged(auth, nextUser => {
    setUser(nextUser)
    setAuthReady(true)
    setData({})
    dataRef.current = {}
    setDataReady(false)
    setError('')
  }), [])

  useEffect(() => {
    if (!user) return undefined
    return onSnapshot(sharedDocument, snapshot => {
      const next = snapshot.exists() ? snapshot.data() : {}
      dataRef.current = next
      setData(next)
      setDataReady(true)
      setError('')
    }, snapshotError => {
      console.error('Erro ao sincronizar os dados do casal:', snapshotError)
      setError('Não foi possível acessar os dados compartilhados. Verifique as regras do Firestore.')
      setDataReady(true)
    })
  }, [user])

  const updateField = useCallback((key, updater, fallback) => {
    const field = fields[key]
    if (!field || !auth.currentUser) return
    const previous = dataRef.current[field] ?? fallback
    const next = typeof updater === 'function' ? updater(previous) : updater
    dataRef.current = { ...dataRef.current, [field]: next }
    setData(current => ({ ...current, [field]: next }))
    setDoc(sharedDocument, { [field]: next }, { merge: true }).catch(writeError => {
      console.error('Erro ao salvar dados compartilhados:', writeError)
      setError('Não foi possível salvar. Confira sua conexão e as regras do Firestore.')
    })
  }, [])

  const importLocalData = useCallback(async () => {
    const imported = {}
    for (const key of localKeys) {
      try {
        const raw = window.localStorage.getItem(key)
        if (raw !== null) imported[fields[key]] = JSON.parse(raw)
      } catch (parseError) {
        console.warn('Um dado local não pôde ser importado:', key, parseError)
      }
    }
    if (!Object.keys(imported).length) return { imported: false, count: 0 }
    await setDoc(sharedDocument, imported, { merge: true })
    return { imported: true, count: Object.keys(imported).length }
  }, [])

  const logout = useCallback(() => signOut(auth), [])
  const hasRemoteData = useMemo(() => Object.keys(data).some(key => remoteFields.includes(key)), [data])
  const hasLocalData = useMemo(() => localKeys.some(key => {
    try { return window.localStorage.getItem(key) !== null } catch { return false }
  }), [user])

  const value = useMemo(() => ({
    user, authReady, dataReady, error, data, updateField, logout,
    importLocalData, hasRemoteData, hasLocalData,
  }), [user, authReady, dataReady, error, data, updateField, logout, importLocalData, hasRemoteData, hasLocalData])

  return <SharedDataContext.Provider value={value}>{children}</SharedDataContext.Provider>
}

export function useSharedDataContext() {
  const context = useContext(SharedDataContext)
  if (!context) throw new Error('useSharedDataContext deve ser usado dentro de SharedDataProvider.')
  return context
}
