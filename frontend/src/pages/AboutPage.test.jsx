import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPortfolio, getSiteSettings } from '../services/endpoints'
import { EMPTY_PORTFOLIO, SETTINGS, renderWithProviders } from '../test/test-utils'
import AboutPage from './AboutPage'

vi.mock('../services/endpoints')

describe('AboutPage draft protection', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    getPortfolio.mockResolvedValue(EMPTY_PORTFOLIO)
  })

  it('shows no philosophy, mission or vision while they are unapproved (null)', async () => {
    getSiteSettings.mockResolvedValue(SETTINGS)
    renderWithProviders(<AboutPage />)
    // Wait until the API data has arrived, then check the drafts stayed out
    await screen.findByText('Intro from the API.')
    expect(screen.queryByText('Our philosophy')).not.toBeInTheDocument()
    expect(screen.queryByText('Our mission')).not.toBeInTheDocument()
    expect(screen.queryByText('Our vision')).not.toBeInTheDocument()
  })

  it('shows the philosophy once the About text is approved', async () => {
    getSiteSettings.mockResolvedValue({ ...SETTINGS, about_text: 'Approved about text.' })
    renderWithProviders(<AboutPage />)
    expect(await screen.findByText('Approved about text.')).toBeInTheDocument()
    expect(screen.getByText('Our philosophy')).toBeInTheDocument()
    expect(screen.queryByText('Our mission')).not.toBeInTheDocument()
  })

  it('shows mission and vision once approved', async () => {
    getSiteSettings.mockResolvedValue({
      ...SETTINGS,
      mission_text: 'Approved mission.',
      vision_text: 'Approved vision.',
    })
    renderWithProviders(<AboutPage />)
    expect(await screen.findByText('Approved mission.')).toBeInTheDocument()
    expect(screen.getByText('Approved vision.')).toBeInTheDocument()
    expect(screen.queryByText('Our philosophy')).not.toBeInTheDocument()
  })
})