import { cn } from '../../utils/cn'

export default function Container({ as: Tag = 'div', className, children, ...rest }) {
  return (
    <Tag className={cn('mx-auto w-full max-w-content px-6 sm:px-8 lg:px-10', className)} {...rest}>
      {children}
    </Tag>
  )
}