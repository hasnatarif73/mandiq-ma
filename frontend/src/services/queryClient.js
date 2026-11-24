import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // content rarely changes: reuse results for 5 minutes
      refetchOnWindowFocus: false,
      // Retry once for temporary problems, never for a 404 (it will not appear by waiting)
      retry: (failureCount, error) => error?.response?.status !== 404 && failureCount < 1,
    },
  },
})