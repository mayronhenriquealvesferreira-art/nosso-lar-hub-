import { useCallback } from 'react'
import { useSharedDataContext } from '../context/SharedDataContext'

// Mantém a interface usada pelas telas, mas persiste no documento Firestore do casal.
export function useLocalStorage(key, initialValue) {
  const { data, dataReady, updateField } = useSharedDataContext()
  const field = {
    'nosso-lar-hub:folders:v1': 'folders',
    'nosso-lar-hub:accounts:v1': 'accounts',
    'nosso-lar-hub:city:v1': 'city',
    'nosso-lar-hub:care-tasks:v1': 'careTasks',
    'nosso-lar-hub:trips:v1': 'trips',
    'nosso-lar-hub:wishes:v1': 'wishes',
    'nosso-lar-hub:christmas:v1': 'christmas',
  }[key]
  const value = field && data[field] !== undefined ? data[field] : initialValue
  const setter = useCallback(next => updateField(key, next, initialValue), [key, initialValue, updateField])
  return [dataReady ? value : initialValue, setter]
}
