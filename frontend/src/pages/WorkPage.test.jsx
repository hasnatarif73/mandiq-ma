import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPortfolio, getSiteSettings } from '../services/endpoints'
import { EMPTY_PORTFOLIO, SETTINGS, renderWithProviders } from '../test/test-utils'
import WorkPage from './WorkPage'

vi.mock('../services/endpoints')

describe('WorkPage filters', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    getSiteSettings.mockResolvedValue(SETTINGS)
    getPortfolio.mockResolvedValue(EMPTY_PORTFOLIO)
  })

  it('shows an empty message when there is no work', async () => {
    renderWithProviders(<WorkPage />)
    expect(await screen.findByText('Our work will appear here soon.')).toBeInTheDocument()
  })

  it('asks the server for the chosen category and offers to clear the filter', async () => {
    const { user } = renderWithProviders(<WorkPage />)
    await screen.findByText('Our work will appear here soon.')

    const filter = screen.getByRole('button', { name: 'Our own brand' })
    expect(filter).toHaveAttribute('aria-pressed', 'false')
    await user.click(filter)

    expect(filter).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() =>
      expect(getPortfolio).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'own_brand' })),
    )
    expect(await screen.findByText('No projects match these filters.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })
})