import { Card } from './ui'
import { useSurface } from '../context/SurfaceContext'
import { cn } from '../utils/cn'
import { mediaUrl } from '../utils/media'

export default function ProjectCard({ project, detailed = false }) {
  const dark = useSurface() === 'dark'
  const ongoing = project.status === 'ongoing'

  return (
    <Card as="article" className="flex h-full flex-col">
      {project.cover_image ? (
        <img
          src={mediaUrl(project.cover_image)}
          alt={project.cover_image_alt}
          loading="lazy"
          className="aspect-[16/10] w-full object-cover"
        />
      ) : (
        // Clearly labelled placeholder until real project images exist
        <div
          className={cn(
            'flex aspect-[16/10] items-center justify-center border border-dashed text-xs uppercase tracking-[0.2em]',
            dark ? 'border-cream/25 text-cream/60' : 'border-ink/30 text-ink/60',
          )}
        >
          Image to be added
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.15em]">
        <span
          className={cn(
            'border px-2 py-1',
             ongoing
                ? dark
                  ? 'border-gold text-cream'
                  : 'border-gold text-[#765512]'
                : dark
                  ? 'border-cream/30 text-cream/70'
                  : 'border-ink/30 text-ink/70',
          )}
        >
          {project.status_display}
        </span>
        {project.period_text && <span className={dark ? 'text-cream/60' : 'text-ink/60'}>{project.period_text}</span>}
      </div>

      <h3 className="mt-4 text-xl sm:text-2xl">{project.title}</h3>
      <p className={cn('mt-1 text-sm', dark ? 'text-cream/60' : 'text-ink/60')}>{project.client_label}</p>
      <p className={cn('mt-4 leading-relaxed', dark ? 'text-cream/80' : 'text-ink/75')}>{project.summary}</p>
        {detailed && project.details && (
            <p className={cn('mt-4 border-t pt-4 text-sm leading-relaxed', dark ? 'border-cream/15 text-cream/70' : 'border-ink/15 text-ink/70')}>
                {project.details}
            </p>
      )}
    </Card>
  )
}