import { createContext, useContext } from 'react'

// 'light' (cream background) or 'dark' (black background).
// Section provides it; other components read it to pick their colors.
export const SurfaceContext = createContext('light')

export function useSurface() {
  return useContext(SurfaceContext)
}