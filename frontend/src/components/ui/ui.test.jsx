import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import logoOnDark from '../../assets/logos/logo-on-dark.png'
import logoOnLight from '../../assets/logos/logo-on-light.png'
import { Button, Em, Logo, Section } from '.'

const inRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('Button', () => {
  it('is a non-submitting button by default', () => {
    render(<Button>Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('type', 'button')
  })

  it('can be a submit button', () => {
    render(<Button type="submit">Send</Button>)
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit')
  })

  it('is disabled and marked busy while loading', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Sending
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Sending' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a router link when given "to"', () => {
    inRouter(<Button to="/contact">Contact</Button>)
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact')
  })

  it('opens web addresses in a new tab, safely and announced', () => {
    render(<Button href="https://instagram.com/mandiq.ma">Instagram</Button>)
    const link = screen.getByRole('link', { name: /Instagram/ })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link).toHaveAccessibleName(/opens in a new tab/i)
  })

  it('keeps tel: links in the same tab', () => {
    render(<Button href="tel:+923715613798">Call</Button>)
    expect(screen.getByRole('link', { name: 'Call' })).not.toHaveAttribute('target')
  })
})

describe('surface switching', () => {
  it('a dark Section uses the dark styling and gold buttons', () => {
    const { container } = render(
      <Section tone="dark">
        <Button>Go</Button>
      </Section>,
    )
    expect(container.querySelector('section')).toHaveClass('surface-dark', 'bg-ink')
    expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('bg-gold')
  })

  it('a light Section uses black buttons', () => {
    render(
      <Section tone="light">
        <Button>Go</Button>
      </Section>,
    )
    const button = screen.getByRole('button', { name: 'Go' })
    expect(button).toHaveClass('bg-ink')
    expect(button).not.toHaveClass('bg-gold')
  })

  it('Em is bright gold on dark and dark gold on light', () => {
    render(
      <>
        <Section tone="dark">
          <Em>dark</Em>
        </Section>
        <Section tone="light">
          <Em>light</Em>
        </Section>
      </>,
    )
    expect(screen.getByText('dark')).toHaveClass('text-gold')
    expect(screen.getByText('light')).toHaveClass('text-gold-dark')
  })

  it('Logo picks the white-lettered file on dark and the black-lettered file on light', () => {
    render(
      <>
        <Section tone="dark" data-testid="dark">
          <Logo />
        </Section>
        <Section tone="light" data-testid="light">
          <Logo />
        </Section>
      </>,
    )
    const [onDark, onLight] = screen.getAllByAltText('MANDIQ.MA Marketing Agency')
    expect(onDark).toHaveAttribute('src', logoOnDark)
    expect(onLight).toHaveAttribute('src', logoOnLight)
  })
})