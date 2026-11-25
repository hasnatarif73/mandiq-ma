export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/work', label: 'Our work' },
  { to: '/leadership', label: 'Leadership' },
]

export const LEGAL_LINKS = [
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms and Conditions' },
]

// Official details from the client's information pack. Used ONLY while the
// API has not answered (or is down). The database is the source of truth.
export const FALLBACK_SETTINGS = {
  company_name: 'MANDIQ.MA',
  tagline: 'Strategy. Creativity. Growth.',
  short_intro:
    'MANDIQ.MA is a marketing agency based in Narowal, Pakistan. We help businesses grow through social media, content, strategy and advertising.',
  phone: '+92 371 5613798',
  whatsapp_number: '923715613798',
  email: 'mandiq.ma@gmail.com',
  address:
    '2nd Floor, Building Opposite Rangers Headquarters, Rehmat Colony, Shakargarh Road, Narowal, Pakistan',
  maps_url: 'https://maps.app.goo.gl/wee4Wm19zsGz8PSC7',
  business_hours: 'Monday to Friday, 10:00 AM to 6:00 PM',
  instagram_url: 'https://instagram.com/mandiq.ma',
  linkedin_url: 'https://linkedin.com/company/mandiq',
  tiktok_url: 'https://tiktok.com/@mandiq7',
  facebook_url: 'https://www.facebook.com/share/19bUGuVHC3/',
}
// The six-step approach, from the client's information pack.
// Names only: the PDF gives no explanation for the steps, so none is invented here.
export const APPROACH_STEPS = ['Market', 'Amplify', 'Narrate', 'Design', 'Ignite', 'Quantify']