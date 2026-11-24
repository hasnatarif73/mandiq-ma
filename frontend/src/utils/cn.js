// cn('a', condition && 'b', undefined) -> 'a b'
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}