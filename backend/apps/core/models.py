"""Core content models: site-wide settings and legal pages."""
from django.core.exceptions import PermissionDenied
from django.core.validators import RegexValidator
from django.db import models


class SiteSettings(models.Model):
    """Site-wide company information. Only ever one row (pk=1)."""

    # Defaults below come from the client's official information pack.
    company_name = models.CharField("Company name", max_length=100, default="MANDIQ.MA")
    tagline = models.CharField(max_length=150, default="Strategy. Creativity. Growth.")
    short_intro = models.TextField(
        "Short introduction",
        default=(
            "MANDIQ.MA is a marketing agency based in Narowal, Pakistan. "
            "We help businesses grow through social media, content, strategy and advertising."
        ),
    )

    phone = models.CharField(
        "Phone (display format)", max_length=30, default="+92 371 5613798"
    )
    whatsapp_number = models.CharField(
        "WhatsApp number (digits only, with country code)",
        max_length=15,
        default="923715613798",
        validators=[RegexValidator(r"^\d{10,15}$", "Digits only, e.g. 923715613798.")],
        help_text="Used to build the wa.me link. No +, spaces or dashes.",
    )
    email = models.EmailField(default="mandiq.ma@gmail.com")
    address = models.TextField(
        default=(
            "2nd Floor, Building Opposite Rangers Headquarters, "
            "Rehmat Colony, Shakargarh Road, Narowal, Pakistan"
        )
    )
    maps_url = models.URLField(
        "Google Maps link", default="https://maps.app.goo.gl/wee4Wm19zsGz8PSC7"
    )
    business_hours = models.CharField(
        max_length=150, default="Monday to Friday, 10:00 AM to 6:00 PM"
    )

    # Instagram and TikTok are different handles: @mandiq.ma and @mandiq7
    instagram_url = models.URLField("Instagram URL", default="https://instagram.com/mandiq.ma")
    linkedin_url = models.URLField("LinkedIn URL", default="https://linkedin.com/company/mandiq")
    tiktok_url = models.URLField("TikTok URL", default="https://tiktok.com/@mandiq7")
    facebook_url = models.URLField(
        "Facebook URL", default="https://www.facebook.com/share/19bUGuVHC3/"
    )

    # Draft content: hidden from the public API until the client approves it
    about_text = models.TextField(
        "About us text (draft)",
        default=(
            "MANDIQ.MA works with businesses that want marketing with a clear purpose. "
            "We combine strategy and creative work so that every post, campaign and page "
            "serves a goal."
        ),
    )
    about_approved = models.BooleanField(
        "About us text approved by client", default=False,
        help_text="Tick only after the client has approved the About us text.",
    )
    mission_text = models.TextField(
        "Mission (draft)",
        default="To give businesses marketing that is clear, creative and built around real results.",
    )
    vision_text = models.TextField(
        "Vision (draft)",
        default="To become a trusted marketing partner for growing businesses in Pakistan and beyond.",
    )
    mission_vision_approved = models.BooleanField(
        "Mission and vision approved by client", default=False,
        help_text="Tick only after the client has approved the mission and vision.",
    )

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"
        constraints = [
            # Database-level guarantee: the only allowed row has id 1
            models.CheckConstraint(
                condition=models.Q(id=1), name="site_settings_single_row"
            ),
        ]

    def __str__(self):
        return "Site settings"

    def save(self, *args, **kwargs):
        self.pk = 1  # always overwrite the same row
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise PermissionDenied("The site settings record cannot be deleted.")

    @classmethod
    def load(cls):
        """Return the single settings row, creating it with defaults if missing."""
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class LegalPage(models.Model):
    """Privacy Policy and Terms. Drafts stay flagged until reviewed."""

    class Slug(models.TextChoices):
        PRIVACY = "privacy-policy", "Privacy Policy"
        TERMS = "terms", "Terms and Conditions"

    slug = models.SlugField(max_length=50, unique=True, choices=Slug.choices)
    title = models.CharField(max_length=150)
    body = models.TextField(help_text="Plain text. Separate paragraphs with a blank line.")
    is_draft = models.BooleanField(
        "Draft (needs legal review)", default=True,
        help_text="Untick only after the client or a lawyer has reviewed this text.",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Legal page"
        verbose_name_plural = "Legal pages"
        ordering = ["slug"]

    def __str__(self):
        return self.title