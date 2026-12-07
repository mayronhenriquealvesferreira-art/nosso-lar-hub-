import { useCallback } from 'react'
import { useSharedDataContext } from '../context/SharedDataContext'

const fieldByKey = {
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

export function useSharedData(key, initialValue) {
  const { data, dataReady, updateField, houseId } = useSharedDataContext()
  const field = fieldByKey[key]
  const value = field && data[field] !== undefined ? data[field] : initialValue
  const setter = useCallback(next => updateField(key, next, initialValue), [key, initialValue, updateField])
  return [dataReady && houseId ? value : initialValue, setter]
}
