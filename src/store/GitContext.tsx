import { createContext, useContext, useRef, type ReactNode } from 'react'
import { useStore } from 'zustand'
import { createGitStore, type GitStore, type GitStoreApi } from './createGitStore'
import type { GitState } from '@/git-engine/types'

const GitContext = createContext<GitStoreApi | null>(null)

export function GitProvider({ children, initial }: { children: ReactNode; initial?: GitState }) {
  const storeRef = useRef<GitStoreApi>()
  if (!storeRef.current) storeRef.current = createGitStore(initial)
  return <GitContext.Provider value={storeRef.current}>{children}</GitContext.Provider>
}

export function useGitStore<T>(selector: (s: GitStore) => T): T {
  const store = useContext(GitContext)
  if (!store) throw new Error('useGitStore 必须在 <GitProvider> 内使用')
  return useStore(store, selector)
}

export function useGitApi(): GitStoreApi {
  const store = useContext(GitContext)
  if (!store) throw new Error('useGitApi 必须在 <GitProvider> 内使用')
  return store
}
