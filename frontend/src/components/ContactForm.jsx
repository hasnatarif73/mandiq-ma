import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useServices } from '../hooks/useContent'
import { getErrorInfo } from '../services/api'
import { submitContact } from '../services/endpoints'
import { cn } from '../utils/cn'
import { Button, Heading } from './ui'

// These rules mirror the backend (apps/contact). The server re-checks everything.
const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100, 'Please use 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .regex(/^$|^[0-9+\-\s()]{7,20}$/, 'Use 7 to 20 digits, spaces, +, - or brackets.'),
  company: z.string().trim().max(150, 'Please use 150 characters or fewer.'),
  service: z.string(), // the chosen service id, or '' for none
  message: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters.')
    .max(3000, 'Please use 3000 characters or fewer.'),
  website: z.string().max(200), // honeypot: people never see or fill this
})

const DEFAULTS = { name: '', email: '', phone: '', company: '', service: '', message: '', website: '' }

// Django calls the field service_of_interest; the form calls it service.
const SERVER_FIELD_TO_FORM_FIELD = { service_of_interest: 'service' }

const inputBase =
  'w-full border bg-cream px-4 py-3 text-ink placeholder:text-ink/50 focus-visible:outline-gold-dark'

function Field({ id, label, optional = false, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-ink/70"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ContactForm() {
  const { data: services } = useServices()
  const [searchParams] = useSearchParams()
  const preselect = searchParams.get('service')
  const preselectApplied = useRef(false)
  const successRef = useRef(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: DEFAULTS })

  const mutation = useMutation({
    mutationFn: submitContact,
    onSuccess: () => reset(DEFAULTS),
    onError: (error) => {
      const { fieldErrors } = getErrorInfo(error)
      for (const [field, message] of Object.entries(fieldErrors)) {
        const name = SERVER_FIELD_TO_FORM_FIELD[field] ?? field
        if (name in DEFAULTS) setError(name, { type: 'server', message })
      }
    },
  })

  // /contact?service=3 (from the Services page) preselects that service once the list has loaded
  useEffect(() => {
    if (preselectApplied.current || !services || !preselect) return
    if (services.some((service) => String(service.id) === preselect)) setValue('service', preselect)
    preselectApplied.current = true
  }, [services, preselect, setValue])

  // After a successful send, move keyboard and screen-reader focus to the thank-you message
  useEffect(() => {
    if (mutation.isSuccess) successRef.current?.focus()
  }, [mutation.isSuccess])

  function onSubmit(values) {
    mutation.mutate({
      name: values.name,
      email: values.email,
      phone: values.phone,
      company: values.company,
      message: values.message,
      website: values.website,
      service_of_interest: values.service ? Number(values.service) : null,
    })
  }

  if (mutation.isSuccess) {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="border border-gold-dark p-8 outline-none sm:p-10">
        <Heading as="h2" size="lg">
          Message received
        </Heading>
        <p className="mt-4 text-lg text-ink/80">{mutation.data.detail}</p>
        <Button variant="outline" className="mt-8" onClick={() => mutation.reset()}>
          Send another message
        </Button>
      </div>
    )
  }

  const failure = mutation.isError ? getErrorInfo(mutation.error) : null

  // Shared accessibility attributes for each input
  const a11y = (name) => ({
    id: `contact-${name}`,
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })
  const border = (name) => (errors[name] ? 'border-red-800' : 'border-ink/40')

  return (
    // noValidate: our own messages appear instead of the browser's pop-ups
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {failure && (
        <div role="alert" className="border border-red-800 p-4 text-sm font-semibold text-red-800">
          {failure.message}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name?.message}>
          <input type="text" autoComplete="name" className={cn(inputBase, border('name'))} {...a11y('name')} {...register('name')} />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" className={cn(inputBase, border('email'))} {...a11y('email')} {...register('email')} />
        </Field>
        <Field id="contact-phone" label="Phone" optional error={errors.phone?.message}>
          <input type="tel" autoComplete="tel" className={cn(inputBase, border('phone'))} {...a11y('phone')} {...register('phone')} />
        </Field>
        <Field id="contact-company" label="Company" optional error={errors.company?.message}>
          <input type="text" autoComplete="organization" className={cn(inputBase, border('company'))} {...a11y('company')} {...register('company')} />
        </Field>
      </div>

      <Field id="contact-service" label="Service of interest" optional error={errors.service?.message}>
        <select className={cn(inputBase, border('service'))} {...a11y('service')} {...register('service')}>
          <option value="">Not sure yet</option>
          {services?.map((service) => (
            <option key={service.id} value={service.id}>
              {service.title}
            </option>
          ))}
        </select>
      </Field>

      <Field id="contact-message" label="Message" error={errors.message?.message}>
        <textarea rows={6} className={cn(inputBase, border('message'))} {...a11y('message')} {...register('message')} />
      </Field>

      {/* Honeypot: off-screen, skipped by keyboard and screen readers. Only bots fill it in. */}
      <div aria-hidden="true" className="absolute left-[-10000px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <Button type="submit" size="lg" loading={mutation.isPending}>
        {mutation.isPending ? 'Sending...' : 'Send message'}
      </Button>
    </form>
  )
}