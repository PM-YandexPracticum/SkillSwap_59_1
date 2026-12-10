import { LOCAL_STORAGE_KEYS } from './constants'

export type StorageKeys = keyof typeof LOCAL_STORAGE_KEYS

export function getStorageItem<T>(key: StorageKeys, defaultValue: T): T {
  try {
    const item = localStorage.getItem(LOCAL_STORAGE_KEYS[key])
    return item ? (JSON.parse(item) as T) : defaultValue
  } catch {
    return defaultValue
  }
}

export function setStorageItem<T>(key: StorageKeys, value: T): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS[key], JSON.stringify(value))
  } catch (error) {
    console.error(`Failed to save to localStorage: ${LOCAL_STORAGE_KEYS[key]}`, error)
    throw error
  }
}

export function removeStorageItem(key: StorageKeys): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEYS[key])
  } catch (error) {
    console.error(`Failed to remove from localStorage: ${LOCAL_STORAGE_KEYS[key]}`, error)
    throw error
  }
}
