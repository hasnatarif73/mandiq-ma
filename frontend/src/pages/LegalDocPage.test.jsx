import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getLegalPage } from '../services/endpoints'
import { axiosError, renderWithProviders } from '../test/test-utils'
import LegalDocPage from './LegalDocPage'

vi.mock('../services/endpoints')

const page = (overrides) => ({
  slug: 'terms',
  title: 'Terms and Conditions',
  body: 'Who we are\nWe are a marketing agency.',
  is_draft: true,
  updated_at: '2026-11-24T19:55:52+05:00',
  ...overrides,
})

const renderTerms = () => renderWithProviders(<LegalDocPage slug="terms" fallbackTitle="Terms" />)

describe('LegalDocPage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('shows the draft banner while the page is a draft', async () => {
    getLegalPage.mockResolvedValue(page({ is_draft: true }))
    renderTerms()
    expect(await screen.findByText('Draft for review')).toBeInTheDocument()
    expect(screen.getByRole('note')).toBeInTheDocument()
  })

  it('hides the banner once the draft flag is cleared', async () => {
    getLegalPage.mockResolvedValue(page({ is_draft: false }))
    renderTerms()
    await screen.findByText(/We are a marketing agency/)
    expect(screen.queryByText('Draft for review')).not.toBeInTheDocument()
  })

  it('turns a short first line into a heading', async () => {
    getLegalPage.mockResolvedValue(page())
    renderTerms()
    expect(await screen.findByRole('heading', { name: 'Who we are' })).toBeInTheDocument()
  })

  it('renders stored text as plain text, never as HTML', async () => {
    getLegalPage.mockResolvedValue(page({ body: '<script>alert(1)</script>' }))
    const { container } = renderTerms()
    expect(await screen.findByText('<script>alert(1)</script>')).toBeInTheDocument()
    expect(container.querySelector('script')).toBeNull()
  })

  it('says the page is unavailable when the API returns 404', async () => {
    getLegalPage.mockRejectedValue(axiosError(404))
    renderTerms()
    expect(await screen.findByText('This page is not available yet.')).toBeInTheDocument()
  })
})