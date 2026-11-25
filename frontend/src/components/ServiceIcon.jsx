import { Briefcase, Compass, Megaphone, MapPin, MessageCircle, Monitor, Share2, Sparkles, Target } from 'lucide-react'

// Maps the icon_name stored in the database to an icon. Only imported icons
// end up in the website bundle, which keeps it small. Lucide has no LinkedIn
// logo, so LinkedIn uses a briefcase. Unknown names fall back to Sparkles.
const icons = {
  'share-2': Share2,
  compass: Compass,
  target: Target,
  monitor: Monitor,
  'map-pin': MapPin,
  'message-circle': MessageCircle,
  linkedin: Briefcase,
  megaphone: Megaphone,
}

export default function ServiceIcon({ name, className = 'h-7 w-7' }) {
  const Icon = icons[name] ?? Sparkles
  return <Icon aria-hidden="true" className={className} />
}