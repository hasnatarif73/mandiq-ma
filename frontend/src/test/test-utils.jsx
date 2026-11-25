import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'
import { FALLBACK_SETTINGS } from '../utils/constants'

/** Renders a component with the same providers the real app has. */
export function renderWithProviders(ui, { route = '/' } = {}) {
  // A fresh client per test, with no retries, so a failing request fails at once
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return {
    user: userEvent.setup(),
    ...render(
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </QueryClientProvider>
      </HelmetProvider>,
    ),
  }
}

/** Builds the error Axios throws for a failed request. Omit status for "no response at all". */
export function axiosError(status, data = {}) {
  if (status === undefined) return new AxiosError('Network Error', 'ERR_NETWORK')
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, { status, data })
}

// Site settings as the API returns them, with all draft texts hidden (null)
export const SETTINGS = {
  ...FALLBACK_SETTINGS,
  short_intro: 'Intro from the API.',
  about_text: null,
  mission_text: null,
  vision_text: null,
}

export const SERVICES = [
  { id: 1, title: 'Marketing Strategy', slug: 'marketing-strategy', icon_name: 'compass', benefits: [] },
  { id: 2, title: 'Paid Advertising', slug: 'paid-advertising', icon_name: 'target', benefits: [] },
]

export const EMPTY_PORTFOLIO = { count: 0, next: null, previous: null, results: [] }