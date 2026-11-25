import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getServices, submitContact } from '../services/endpoints'
import { SERVICES, axiosError, renderWithProviders } from '../test/test-utils'
import ContactForm from './ContactForm'

// Replace every API function with a controllable fake. No real network is used.
vi.mock('../services/endpoints')

const THANK_YOU = 'Thank you. Your message has been received and we will get back to you soon.'

async function fillValidForm(user) {
  await user.type(screen.getByLabelText('Name'), 'Test User')
  await user.type(screen.getByLabelText('Email'), 'test@example.com')
  await user.type(screen.getByLabelText('Message'), 'This is a test message.')
}

const submit = (user) => user.click(screen.getByRole('button', { name: /send message/i }))

describe('ContactForm', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    getServices.mockResolvedValue(SERVICES)
  })

  it('shows field errors and sends nothing when the form is empty', async () => {
    const { user } = renderWithProviders(<ContactForm />)
    await submit(user)
    expect(await screen.findByText('Please enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument()
    expect(screen.getByText('Please write at least 10 characters.')).toBeInTheDocument()
    expect(submitContact).not.toHaveBeenCalled()
  })

  it('rejects an invalid phone number', async () => {
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await user.type(screen.getByLabelText(/^Phone/), 'abc')
    await submit(user)
    expect(await screen.findByText(/Use 7 to 20 digits/)).toBeInTheDocument()
    expect(submitContact).not.toHaveBeenCalled()
  })

  it('links each error to its field for screen readers', async () => {
    const { user } = renderWithProviders(<ContactForm />)
    await submit(user)
    const name = screen.getByLabelText('Name')
    await waitFor(() => expect(name).toHaveAttribute('aria-invalid', 'true'))
    expect(name).toHaveAttribute('aria-describedby', 'contact-name-error')
  })

  it('sends the right payload and shows the server thank-you message', async () => {
    submitContact.mockResolvedValue({ detail: THANK_YOU })
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await submit(user)

    expect(await screen.findByRole('heading', { name: 'Message received' })).toBeInTheDocument()
    expect(screen.getByText(THANK_YOU)).toBeInTheDocument()
    // [0][0] is the payload. Newer TanStack Query versions pass extra arguments after it.
    expect(submitContact.mock.calls[0][0]).toEqual({
      name: 'Test User',
      email: 'test@example.com',
      phone: '',
      company: '',
      message: 'This is a test message.',
      website: '',
      service_of_interest: null,
    })
  })

  it('sends the chosen service as a number', async () => {
    submitContact.mockResolvedValue({ detail: THANK_YOU })
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await screen.findByRole('option', { name: 'Paid Advertising' })
    await user.selectOptions(screen.getByLabelText(/Service of interest/), 'Paid Advertising')
    await submit(user)
    await screen.findByText('Message received')
    expect(submitContact.mock.calls[0][0].service_of_interest).toBe(2)
  })

  it('preselects the service from ?service= in the address', async () => {
    renderWithProviders(<ContactForm />, { route: '/contact?service=2' })
    await waitFor(() => expect(screen.getByLabelText(/Service of interest/)).toHaveValue('2'))
  })

  it('shows a fresh empty form after "Send another message"', async () => {
    submitContact.mockResolvedValue({ detail: THANK_YOU })
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await submit(user)
    await user.click(await screen.findByRole('button', { name: 'Send another message' }))
    expect(screen.getByLabelText('Name')).toHaveValue('')
  })

  it('puts a server validation error under the right field and keeps the typed text', async () => {
    submitContact.mockRejectedValue(axiosError(400, { email: ['The server rejected this email.'] }))
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await submit(user)

    expect(await screen.findByText('The server rejected this email.')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/check the highlighted fields/i)
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Name')).toHaveValue('Test User')
  })

  it('maps the server field service_of_interest onto the service dropdown', async () => {
    submitContact.mockRejectedValue(axiosError(400, { service_of_interest: ['That service is not available.'] }))
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await submit(user)
    expect(await screen.findByText('That service is not available.')).toBeInTheDocument()
  })

  it('shows a rate-limit message on 429', async () => {
    submitContact.mockRejectedValue(axiosError(429))
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await submit(user)
    expect(await screen.findByRole('alert')).toHaveTextContent(/too many attempts/i)
  })

  it('shows a connection message and keeps the text when the server is unreachable', async () => {
    submitContact.mockRejectedValue(axiosError())
    const { user } = renderWithProviders(<ContactForm />)
    await fillValidForm(user)
    await submit(user)
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not reach the server/i)
    expect(screen.getByLabelText('Message')).toHaveValue('This is a test message.')
  })

  it('has a honeypot that people cannot reach', () => {
    renderWithProviders(<ContactForm />)
    const honeypot = screen.getByLabelText('Leave this field empty')
    expect(honeypot).toHaveAttribute('tabindex', '-1')
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull()
  })
})