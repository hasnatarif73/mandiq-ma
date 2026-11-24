"""Initial website content, taken from the client's official information pack.

Nothing here is invented. Benefits restate what the PDF says about each service.
"""

SERVICES = [
    {
        "title": "Social Media Management",
        "slug": "social-media-management",
        "icon_name": "share-2",
        "short_description": "Planning, content, videography, posting and reporting across Instagram, Facebook and TikTok.",
        "description": (
            "Planning, content creation, videography and editing, posting and reporting "
            "across Instagram, Facebook and TikTok. Includes branding and logo design."
        ),
        "benefits": [
            "Planning, content creation and posting in one place",
            "Videography and editing included",
            "Reporting across Instagram, Facebook and TikTok",
            "Branding and logo design included",
        ],
    },
    {
        "title": "Marketing Strategy",
        "slug": "marketing-strategy",
        "icon_name": "compass",
        "short_description": "A clear plan for who to reach, what to say and how to measure it.",
        "description": "A clear plan for who to reach, what to say and how to measure it.",
        "benefits": [
            "Clarity on who to reach",
            "Clarity on what to say",
            "A plan for how to measure it",
        ],
    },
    {
        "title": "Paid Advertising",
        "slug": "paid-advertising",
        "icon_name": "target",
        "short_description": "Ad campaigns with a defined objective, audience and budget.",
        "description": "Ad campaigns with a defined objective, audience and budget.",
        "benefits": [
            "A defined objective for every campaign",
            "A defined audience",
            "A defined budget",
        ],
    },
    {
        "title": "Website Design and Development",
        "slug": "website-design-and-development",
        "icon_name": "monitor",
        "short_description": "Business websites built around your products and goals.",
        "description": "Business websites built around your products and goals.",
        "benefits": [
            "Built around your products",
            "Built around your goals",
        ],
    },
    {
        "title": "Google Business Profile",
        "slug": "google-business-profile",
        "icon_name": "map-pin",
        "short_description": "Setting up and managing your business listing on Google.",
        "description": "Setting up and managing your business listing on Google.",
        "benefits": [
            "Your business listing set up on Google",
            "Your listing managed for you",
        ],
    },
    {
        "title": "WhatsApp Business Catalogue",
        "slug": "whatsapp-business-catalogue",
        "icon_name": "message-circle",
        "short_description": "A product catalogue on WhatsApp so customers can browse and enquire.",
        "description": "A product catalogue on WhatsApp so customers can browse and enquire.",
        "benefits": [
            "Customers can browse your products on WhatsApp",
            "Customers can enquire directly",
        ],
    },
    {
        "title": "LinkedIn Presence",
        "slug": "linkedin-presence",
        "icon_name": "linkedin",
        "short_description": "Setting up and managing a professional company page.",
        "description": "Setting up and managing a professional company page.",
        "benefits": [
            "A professional company page set up",
            "The page managed for you",
        ],
    },
]

# The retail chain is deliberately unnamed. Bunjoja is named because the
# partnership has been announced (see the information pack).
PORTFOLIO = [
    {
        "title": "Social media for a retail chain",
        "slug": "retail-chain-social-media",
        "category": "client_work",
        "status": "past",
        "client_label": "Retail chain, five branches",
        "client_name": "",
        "is_client_named": False,
        "period_text": "Previous client",
        "summary": "Social media content for a grocery and retail chain in Punjab.",
        "details": (
            "Planned and produced social media content for a grocery and retail chain "
            "in Punjab, including a scripted 7-day launch calendar, a 15-day action plan, "
            "a paid ads plan, and posts, carousels, stories and reel concepts."
        ),
        "order": 1,
    },
    {
        "title": "Bunjoja, Narowal",
        "slug": "bunjoja-narowal",
        "category": "client_work",
        "status": "ongoing",
        "client_label": "Restaurant brand, Narowal branch",
        "client_name": "Bunjoja",
        "is_client_named": True,
        "period_text": "Started November 2026",
        "summary": "Local social media and content partner for the Narowal branch of Bunjoja.",
        "details": (
            "Local social media and content partner for the Narowal branch of Bunjoja, "
            "producing reels end to end: idea, script, shoot, edit and post."
        ),
        "order": 2,
    },
    {
        "title": "MANDIQ.MA social media",
        "slug": "mandiq-own-social-media",
        "category": "own_brand",
        "status": "ongoing",
        "client_label": "Our own brand",
        "client_name": "",
        "is_client_named": False,
        "period_text": "",
        "summary": "Our own Instagram and TikTok, made for business owners.",
        "details": (
            "MANDIQ.MA runs its own Instagram and TikTok, publishing educational carousels, "
            "photomode posts and interactive stories for business owners."
        ),
        "order": 3,
    },
    {
        "title": "Proposals and concept work",
        "slug": "proposals-and-concept-work",
        "category": "concept",
        "status": "past",
        "client_label": "Local restaurants and businesses",
        "client_name": "",
        "is_client_named": False,
        "period_text": "",
        "summary": "Marketing proposals for local businesses and a concept campaign for a café.",
        "details": (
            "Marketing proposals for local restaurants and businesses, and a concept "
            "campaign for a café."
        ),
        "order": 4,
    },
]

TEAM = [
    {
        "name": "M. Abdullah Ejazi",
        "role": "CEO, MANDIQ.MA",
        "bio": "",  # The PDF gives no biography. The client can add approved text in the admin.
        "order": 1,
        "credentials": [
            {
                "kind": "education",
                "title": "BBA (Hons) in Marketing, minor in Media Studies",
                "organisation": "Lahore School of Economics",
                "period_text": "2022 to 2026",
                "order": 1,
            },
            {
                "kind": "experience",
                "title": "Marketing and Business Development Associate",
                "organisation": "Oritale",
                "period_text": "February to July 2026",
                "order": 1,
            },
            {
                "kind": "experience",
                "title": "Marketing Intern",
                "organisation": "Bayer AG",
                "period_text": "2024",
                "order": 2,
            },
            {
                "kind": "experience",
                "title": "Research Intern",
                "organisation": "CERP",
                "period_text": "2023",
                "order": 3,
            },
        ],
    },
]

PRIVACY_BODY = """DRAFT FOR REVIEW. This text is a placeholder prepared during website development. It has not been reviewed by MANDIQ.MA or by a lawyer and must not be treated as final legal text.

Who we are
MANDIQ.MA is a marketing agency based in Narowal, Pakistan. You can contact us at mandiq.ma@gmail.com or +92 371 5613798.

What information we collect
When you use the contact form on this website, we collect the information you enter: your name, email address and message, and, if you choose to give them, your phone number, company name and the service you are interested in. We also record the IP address and browser details of the device used to send the form, to help us prevent spam and abuse.

How we use it
We use this information to reply to your enquiry and to protect the website from spam. [To be confirmed by MANDIQ.MA: any other uses.]

Who can see it
Messages are stored in the website's database and can be read by authorised MANDIQ.MA staff. [To be confirmed by MANDIQ.MA: whether any outside providers, such as hosting or email services, handle this data.]

How long we keep it
[To be confirmed by MANDIQ.MA: how long enquiries are kept.]

Your choices
You can ask us to correct or delete the information you sent us by emailing mandiq.ma@gmail.com. [To be confirmed by MANDIQ.MA and a legal adviser: the exact rights and process.]

Cookies
At the time of writing this draft, the website does not use analytics or advertising cookies. [Confirm before publishing, and update this section if that changes.]

Changes to this policy
[To be confirmed: how changes will be announced.]
"""

TERMS_BODY = """DRAFT FOR REVIEW. This text is a placeholder prepared during website development. It has not been reviewed by MANDIQ.MA or by a lawyer and must not be treated as final legal text.

About these terms
By using this website you agree to these terms. If you do not agree, please do not use the website.

About the information on this website
The website describes the services offered by MANDIQ.MA. It is general information. It is not an offer, and it does not promise any particular result. [To be confirmed by MANDIQ.MA.]

Our services
Work for clients is agreed separately with each client. [To be confirmed by MANDIQ.MA: how agreements, fees and approvals are handled.]

Content on this website
The text, design and logo on this website belong to MANDIQ.MA unless stated otherwise. [To be confirmed by a legal adviser: permitted use of the content.]

Links to other websites
The website links to other sites, such as our social media pages. We are not responsible for the content of other websites.

Limits of responsibility
[To be written by a legal adviser.]

Governing law
[To be confirmed by a legal adviser: governing law and jurisdiction.]

Contact
Questions about these terms can be sent to mandiq.ma@gmail.com.
"""

LEGAL_PAGES = [
    {"slug": "privacy-policy", "title": "Privacy Policy", "body": PRIVACY_BODY},
    {"slug": "terms", "title": "Terms and Conditions", "body": TERMS_BODY},
]