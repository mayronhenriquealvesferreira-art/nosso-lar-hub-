import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  Timestamp, deleteDoc, deleteField, doc, getDoc, onSnapshot, runTransaction,
  serverTimestamp, setDoc, writeBatch,
} from 'firebase/firestore'
import { auth, db } from '../firebase'

const SharedDataContext = createContext(null)
const legacyDocument = doc(db, 'casais', 'nosso-lar')
const legacyMigrationMarker = doc(db, 'convites', '_legacy-migration-status')
const dataFields = {
  'nosso-lar-hub:folders:v1': 'folders',
  'nosso-lar-hub:accounts:v1': 'accounts',
  'nosso-lar-hub:city:v1': 'city',
  'nosso-lar-hub:care-tasks:v1': 'careTasks',
  'nosso-lar-hub:trips:v1': 'trips',
  'nosso-lar-hub:wishes:v1': 'wishes',
  'nosso-lar-hub:christmas:v1': 'christmas',
  'nosso-lar-hub:shopping-list:v1': 'shoppingList',
  'nosso-lar-hub:budgets:v1': 'budgets',
}
const localKeys = Object.keys(dataFields)
const dataNames = Object.values(dataFields)
const getInviteFromUrl = () => {
  try {
    const urlCode = new URLSearchParams(window.location.search).get('convite')
    if (urlCode) {
      window.sessionStorage.setItem('nosso-lar-hub:pending-invite', urlCode)
      return urlCode
    }
    return window.sessionStorage.getItem('nosso-lar-hub:pending-invite') || ''
  } catch { return '' }
}
const clearPendingInvite = () => {
  try {
    window.sessionStorage.removeItem('nosso-lar-hub:pending-invite')
    const url = new URL(window.location.href)
    url.searchParams.delete('convite')
    window.history.replaceState({}, '', url.pathname + url.search + url.hash)
  } catch { /* ambiente sem sessionStorage */ }
}
const randomId = () => {
  if (!globalThis.crypto?.randomUUID) throw new Error('Este navegador não oferece geração segura de convites.')
  return globalThis.crypto.randomUUID()
}
const memberInfo = user => ({
  uid: user.uid,
  nome: user.displayName || user.email || 'Pessoa do casal',
  foto: user.photoURL || '',
  email: user.email || '',
})
const mergeList = (remote = [], local = []) => {
  const merged = [...remote]
  for (const item of local) {
    const index = item?.id
      ? merged.findIndex(existing => existing?.id === item.id)
      : merged.findIndex(existing => JSON.stringify(existing) === JSON.stringify(item))
    if (index < 0) merged.push(item)
    else if (item && typeof item === 'object' && !Array.isArray(item)) {
      const existing = merged[index]
      merged[index] = { ...item, ...existing }
      if (Array.isArray(item.items) || Array.isArray(existing?.items)) {
        merged[index].items = mergeList(existing?.items || [], item.items || [])
      }
    }
  }
  return merged
}
const mergeField = (remote, local) => {
  if (Array.isArray(remote) && Array.isArray(local)) return mergeList(remote, local)
  if (remote === undefined || remote === null || remote === '') return local
  if (remote && local && typeof remote === 'object' && typeof local === 'object' && !Array.isArray(remote) && !Array.isArray(local)) return { ...local, ...remote }
  return remote
}

export function SharedDataProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState(null)
  const [profileReady, setProfileReady] = useState(false)
  const [houseId, setHouseId] = useState('')
  const [house, setHouse] = useState(null)
  const [houseReady, setHouseReady] = useState(false)
  const [data, setData] = useState({})
  const [dataReady, setDataReady] = useState(false)
  const [error, setError] = useState('')
  const [pendingInviteCode, setPendingInviteCode] = useState(getInviteFromUrl)
  const [legacyAvailable, setLegacyAvailable] = useState(false)
  const dataRef = useRef({})

  useEffect(() => onAuthStateChanged(auth, nextUser => {
    setUser(nextUser)
    setAuthReady(true)
    setProfile(null)
    setLegacyAvailable(false)
    setProfileReady(false)
    setHouseId('')
    setHouse(null)
    setHouseReady(false)
    setData({})
    setDataReady(false)
    dataRef.current = {}
    setError('')
    if (!nextUser) {
      setProfileReady(true)
      setHouseReady(true)
    }
  }), [])

  useEffect(() => {
    if (!user) return undefined
    return onSnapshot(doc(db, 'usuarios', user.uid), snapshot => {
      const nextProfile = snapshot.exists() ? snapshot.data() : {}
      setProfile(nextProfile)
      setHouseId(nextProfile.casaId || '')
      setProfileReady(true)
      if (!nextProfile.casaId) {
        setHouse(null)
        setHouseReady(true)
        setData({})
        dataRef.current = {}
        setDataReady(false)
      } else {
        setHouseReady(false)
        setDataReady(false)
      }
    }, snapshotError => {
      console.error('Erro ao carregar o perfil:', snapshotError)
      setError('Não foi possível localizar sua casa. Verifique as regras do Firestore.')
      setProfileReady(true)
      setHouseReady(true)
    })
  }, [user])

  useEffect(() => {
    if (!user || !houseId) return undefined
    return onSnapshot(doc(db, 'casas', houseId), snapshot => {
      if (!snapshot.exists()) {
        setHouse(null)
        setError('Sua casa não foi encontrada. Entre em contato com quem enviou o convite.')
      } else {
        const nextHouse = snapshot.data()
        setHouse(nextHouse)
        dataRef.current = nextHouse
        setData(nextHouse)
        setError('')
      }
      setHouseReady(true)
      setDataReady(true)
    }, snapshotError => {
      console.error('Erro ao sincronizar a casa:', snapshotError)
      setError('Não foi possível acessar os dados desta casa. Confira as regras do Firestore.')
      setHouseReady(true)
      setDataReady(true)
    })
  }, [user, houseId])

  const dismissInvite = useCallback(() => { clearPendingInvite(); setPendingInviteCode('') }, [])

  const createHouse = useCallback(async name => {
    if (!auth.currentUser) throw new Error('Entre com o Google antes de criar sua casa.')
    const cleanName = name.trim()
    if (!cleanName) throw new Error('Informe o nome da casa.')
    if (houseId) throw new Error('Você já pertence a uma casa.')
    const uid = auth.currentUser.uid
    const newHouseId = randomId()
    const houseRef = doc(db, 'casas', newHouseId)
    const profileRef = doc(db, 'usuarios', uid)
    const [legacySnapshot, migrationMarker] = await Promise.all([getDoc(legacyDocument), getDoc(legacyMigrationMarker)])
    const batch = writeBatch(db)
    batch.set(houseRef, {
      nome: cleanName,
      criadoPor: uid,
      criadoEm: serverTimestamp(),
      membros: [uid],
      membrosInfo: [memberInfo(auth.currentUser)],
    })
    batch.set(profileRef, { casaId: newHouseId, atualizadoEm: serverTimestamp() }, { merge: true })
    await batch.commit()
    setLegacyAvailable(!migrationMarker.exists() && legacySnapshot.exists() && dataNames.some(field => legacySnapshot.data()[field] !== undefined))
    return newHouseId
  }, [houseId])

  const getInviteDetails = useCallback(async code => {
    if (!code) return null
    const inviteSnapshot = await getDoc(doc(db, 'convites', code))
    if (!inviteSnapshot.exists()) return null
    const invite = inviteSnapshot.data()
    const houseSnapshot = await getDoc(doc(db, 'casas', invite.casaId))
    if (!houseSnapshot.exists()) return null
    return { code, invite, house: houseSnapshot.data() }
  }, [])

  const acceptInvite = useCallback(async (code, switchHouse = false) => {
    if (!auth.currentUser) throw new Error('Entre com o Google para aceitar o convite.')
    const uid = auth.currentUser.uid
    const inviteRef = doc(db, 'convites', code)
    const profileRef = doc(db, 'usuarios', uid)
    await runTransaction(db, async transaction => {
      const [inviteSnapshot, profileSnapshot] = await Promise.all([
        transaction.get(inviteRef), transaction.get(profileRef),
      ])
      if (!inviteSnapshot.exists()) throw new Error('Este convite não existe ou foi cancelado.')
      const invite = inviteSnapshot.data()
      if (!invite.ativo || !invite.expiraEm || invite.expiraEm.toDate() <= new Date()) throw new Error('Este convite expirou ou foi cancelado.')
      if (Number(invite.usos || 0) >= Number(invite.maxUsos || 2)) throw new Error('Este convite já atingiu o limite de utilizações.')
      const currentHouseId = profileSnapshot.exists() ? profileSnapshot.data().casaId : ''
      if (currentHouseId && currentHouseId !== invite.casaId && !switchHouse) throw new Error('Você já pertence a outra casa. Confirme a troca para continuar.')
      const newHouseRef = doc(db, 'casas', invite.casaId)
      const newHouseSnapshot = await transaction.get(newHouseRef)
      if (!newHouseSnapshot.exists()) throw new Error('A casa deste convite não está mais disponível.')
      const newHouse = newHouseSnapshot.data()
      const oldHouseRef = currentHouseId && currentHouseId !== invite.casaId ? doc(db, 'casas', currentHouseId) : null
      const oldHouseSnapshot = oldHouseRef ? await transaction.get(oldHouseRef) : null
      if (oldHouseRef && oldHouseSnapshot?.exists()) {
        const oldHouse = oldHouseSnapshot.data()
        const remaining = (oldHouse.membros || []).filter(memberUid => memberUid !== uid)
        const remainingInfo = (oldHouse.membrosInfo || []).filter(member => member.uid !== uid)
        if (remaining.length) transaction.update(oldHouseRef, { membros: remaining, membrosInfo: remainingInfo })
        else transaction.delete(oldHouseRef)
      }
      const members = newHouse.membros || []
      const membersInfo = newHouse.membrosInfo || []
      if (!members.includes(uid)) {
        transaction.update(newHouseRef, {
          membros: [...members, uid],
          membrosInfo: [...membersInfo.filter(member => member.uid !== uid), memberInfo(auth.currentUser)],
        })
        transaction.update(inviteRef, { usos: Number(invite.usos || 0) + 1 })
      } else {
        transaction.update(inviteRef, { usos: Number(invite.usos || 0) + 1 })
      }
      transaction.set(profileRef, { casaId: invite.casaId, atualizadoEm: serverTimestamp() }, { merge: true })
    })
    clearPendingInvite()
    setPendingInviteCode('')
  }, [])

  const createInvite = useCallback(async () => {
    if (!user || !houseId) throw new Error('Você precisa estar em uma casa para convidar alguém.')
    const code = randomId() + randomId()
    const now = new Date()
    const inviteRef = doc(db, 'convites', code)
    await setDoc(inviteRef, {
      casaId: houseId,
      criadoPor: user.uid,
      criadoEm: serverTimestamp(),
      expiraEm: Timestamp.fromDate(new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)),
      usos: 0,
      maxUsos: 2,
      ativo: true,
    })
    return { code, url: `https://nosso-lar-hub.vercel.app/?convite=${code}` }
  }, [user, houseId])

  const cancelInvite = useCallback(async code => {
    await deleteDoc(doc(db, 'convites', code))
  }, [])

  const leaveHouse = useCallback(async () => {
    if (!user || !houseId) return { deleted: false }
    const houseRef = doc(db, 'casas', houseId)
    const profileRef = doc(db, 'usuarios', user.uid)
    const result = await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(houseRef)
      if (snapshot.exists()) {
        const current = snapshot.data()
        const remaining = (current.membros || []).filter(uid => uid !== user.uid)
        const remainingInfo = (current.membrosInfo || []).filter(member => member.uid !== user.uid)
        if (remaining.length) transaction.update(houseRef, { membros: remaining, membrosInfo: remainingInfo })
        else transaction.delete(houseRef)
        transaction.update(profileRef, { casaId: deleteField(), atualizadoEm: serverTimestamp() })
        return { deleted: remaining.length === 0 }
      }
      transaction.update(profileRef, { casaId: deleteField(), atualizadoEm: serverTimestamp() })
      return { deleted: false }
    })
    return result
  }, [user, houseId])

  const migrateLegacyData = useCallback(async () => {
    if (!houseId || !user) throw new Error('Crie sua casa antes de migrar os dados.')
    const houseRef = doc(db, 'casas', houseId)
    const result = await runTransaction(db, async transaction => {
      const [markerSnapshot, legacySnapshot, houseSnapshot] = await Promise.all([
        transaction.get(legacyMigrationMarker),
        transaction.get(legacyDocument),
        transaction.get(houseRef),
      ])
      if (markerSnapshot.exists()) return { migrated: false, alreadyMigrated: true }
      if (!legacySnapshot.exists()) return { migrated: false }
      const legacy = legacySnapshot.data()
      const current = houseSnapshot.exists() ? houseSnapshot.data() : dataRef.current
      const content = Object.fromEntries(dataNames.filter(field => legacy[field] !== undefined).map(field => [field, mergeField(current[field], legacy[field])]))
      if (!Object.keys(content).length) return { migrated: false }
      transaction.set(houseRef, { ...content, dadosAntigosMigradosEm: serverTimestamp() }, { merge: true })
      transaction.set(legacyMigrationMarker, {
        tipo: 'migracao_legado',
        casaId: houseId,
        criadoPor: user.uid,
        criadoEm: serverTimestamp(),
      })
      return { migrated: true, count: Object.keys(content).length }
    })
    if (result.migrated) {
      const snapshot = await getDoc(houseRef)
      const updated = snapshot.exists() ? snapshot.data() : {}
      dataRef.current = updated
      setData(updated)
    }
    setLegacyAvailable(false)
    return result
  }, [houseId, user])

  const importLocalData = useCallback(async () => {
    if (!houseId) throw new Error('Crie ou entre em uma casa antes de importar.')
    const imported = {}
    for (const key of localKeys) {
      try {
        const raw = window.localStorage.getItem(key)
        if (raw !== null) imported[dataFields[key]] = JSON.parse(raw)
      } catch (parseError) { console.warn('Dado local ignorado:', key, parseError) }
    }
    if (!Object.keys(imported).length) return { imported: false, count: 0 }
    const merged = Object.fromEntries(Object.entries(imported).map(([field, value]) => [field, mergeField(dataRef.current[field], value)]))
    await setDoc(doc(db, 'casas', houseId), merged, { merge: true })
    dataRef.current = { ...dataRef.current, ...merged }
    setData(current => ({ ...current, ...merged }))
    return { imported: true, count: Object.keys(merged).length }
  }, [houseId])

  const restoreHouseData = useCallback(async (backupData, mode = 'merge') => {
    if (!houseId || !auth.currentUser) throw new Error('Entre na sua casa para restaurar um backup.')
    const fields = ['folders', 'accounts', 'city', 'careTasks', 'trips', 'wishes', 'christmas', 'shoppingList', 'budgets']
    const incoming = Object.fromEntries(fields.filter(field => Object.prototype.hasOwnProperty.call(backupData, field)).map(field => [field, backupData[field]]))
    const houseRef = doc(db, 'casas', houseId)
    if (mode === 'replace') {
      const defaults = { folders: [], accounts: [], city: '', careTasks: [], trips: [], wishes: [], christmas: [], shoppingList: { items: [], history: [] }, budgets: { generalLimit: 0, categoryLimits: {} } }
      const current = dataRef.current || {}
      const metadata = Object.fromEntries(Object.entries(current).filter(([field]) => !fields.includes(field)))
      metadata.nome = metadata.nome || house?.nome || 'Minha casa'
      metadata.criadoPor = metadata.criadoPor || user.uid
      metadata.criadoEm = metadata.criadoEm || serverTimestamp()
      metadata.membros = metadata.membros || [user.uid]
      metadata.membrosInfo = metadata.membrosInfo || [memberInfo(user)]
      const restored = { ...metadata, ...defaults, ...incoming }
      await setDoc(houseRef, restored)
      dataRef.current = restored
      setData(restored)
      setHouse(restored)
      return { mode, fields: Object.keys(incoming).length }
    }
    const merged = Object.fromEntries(Object.entries(incoming).map(([field, value]) => {
      const existing = dataRef.current[field]
      if (field === 'shoppingList') return [field, {
        ...(existing || {}),
        ...value,
        items: mergeList(existing?.items || [], value.items || []),
        history: [...new Set([...(existing?.history || []), ...(value.history || [])])],
      }]
      if (field === 'budgets') return [field, {
        ...(existing || {}),
        ...value,
        categoryLimits: { ...(existing?.categoryLimits || {}), ...(value.categoryLimits || {}) },
      }]
      return [field, mergeField(existing, value)]
    }))
    await setDoc(houseRef, merged, { merge: true })
    dataRef.current = { ...dataRef.current, ...merged }
    setData(current => ({ ...current, ...merged }))
    setHouse(current => ({ ...current, ...merged }))
    return { mode, fields: Object.keys(merged).length }
  }, [houseId, house, user])

  const updateField = useCallback(async (key, updater, fallback) => {
    const field = dataFields[key]
    if (!field || !houseId || !auth.currentUser) throw new Error('Não foi possível identificar sua casa para salvar.')
    const previous = dataRef.current[field] ?? fallback
    const next = typeof updater === 'function' ? updater(previous) : updater
    dataRef.current = { ...dataRef.current, [field]: next }
    setData(current => ({ ...current, [field]: next }))
    try {
      await setDoc(doc(db, 'casas', houseId), { [field]: next }, { merge: true })
      setError('')
      return next
    } catch (writeError) {
      console.error('Erro ao salvar dados da casa:', writeError)
      if (dataRef.current[field] === next) {
        dataRef.current = { ...dataRef.current, [field]: previous }
        setData(current => ({ ...current, [field]: previous }))
      }
      setError('Não foi possível salvar no Firestore. Verifique sua conexão e tente novamente.')
      throw new Error('Não foi possível salvar no Firestore. Verifique sua conexão e tente novamente.')
    }
  }, [houseId])

  const logout = useCallback(() => signOut(auth), [])
  const hasLocalData = useMemo(() => localKeys.some(key => {
    try { return window.localStorage.getItem(key) !== null } catch { return false }
  }), [user])
  const value = useMemo(() => ({
    user, authReady, profileReady, houseReady, dataReady, error, data, house, houseId,
    pendingInviteCode, legacyAvailable, hasLocalData,
    updateField, restoreHouseData, logout, createHouse, getInviteDetails, acceptInvite, createInvite,
    cancelInvite, leaveHouse, migrateLegacyData, importLocalData, dismissInvite,
  }), [user, authReady, profileReady, houseReady, dataReady, error, data, house, houseId,
    pendingInviteCode, legacyAvailable, hasLocalData, updateField, restoreHouseData, logout, createHouse,
    getInviteDetails, acceptInvite, createInvite, cancelInvite, leaveHouse, migrateLegacyData, importLocalData, dismissInvite])
  return <SharedDataContext.Provider value={value}>{children}</SharedDataContext.Provider>
}

export function useSharedDataContext() {
  const context = useContext(SharedDataContext)
  if (!context) throw new Error('useSharedDataContext deve ser usado dentro de SharedDataProvider.')
  return context
}
