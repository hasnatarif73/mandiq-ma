import { useSurface } from '../../context/SurfaceContext'
import { cn } from '../../utils/cn'
import { APPROACH_STEPS } from '../../utils/constants'
import { Reveal } from '../ui'

/** The six-step approach as a numbered grid. Adapts to a light or dark Section. */
export default function ApproachSteps() {
  const dark = useSurface() === 'dark'

  return (
    <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {APPROACH_STEPS.map((step, index) => (
        <li key={step}>
          <Reveal delay={(index % 3) * 0.08}>
            <div className="border-t border-gold pt-5">
              <span
                aria-hidden="true"
                className={cn('font-serif text-5xl font-bold', dark ? 'text-gold' : 'text-gold-dark')}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-2xl sm:text-3xl">
                <span className="sr-only">Step {index + 1}: </span>
                {step}
              </h3>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}