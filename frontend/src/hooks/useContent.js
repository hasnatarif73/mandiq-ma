import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getLegalPage,
  getPortfolio,
  getServices,
  getSiteSettings,
  getTeam,
} from '../services/endpoints'

// Each hook gives a page { data, isPending, isError, error, refetch }.
// The queryKey is the cache label: two components asking for the same key
// share one request.
export const useSiteSettings = () => useQuery({ queryKey: ['site-settings'], queryFn: getSiteSettings })
export const useServices = () => useQuery({ queryKey: ['services'], queryFn: getServices })
export const useTeam = () => useQuery({ queryKey: ['team'], queryFn: getTeam })
export const usePortfolio = (params = {}) =>
  useQuery({
    queryKey: ['portfolio', params],
    queryFn: () => getPortfolio(params),
    placeholderData: keepPreviousData, // show the old list until the new one arrives
  })
export const useLegalPage = (slug) =>
  useQuery({ queryKey: ['legal', slug], queryFn: () => getLegalPage(slug) })
