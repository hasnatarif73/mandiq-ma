import { FALLBACK_SETTINGS } from '../utils/constants'
import { useSiteSettings } from './useContent'

/** Site settings from the API, or the official PDF details while loading or if the API is down. */
export function useSettings() {
  const { data } = useSiteSettings()
  return data ?? FALLBACK_SETTINGS
}