"""Portfolio / experience entries shown on the Home and Work pages."""
from django.core.exceptions import ValidationError
from django.db import models


class PortfolioProject(models.Model):
    class Category(models.TextChoices):
        CLIENT_WORK = "client_work", "Client work"
        OWN_BRAND = "own_brand", "Our own brand"
        CONCEPT = "concept", "Proposals and concept work"

    class Status(models.TextChoices):
        ONGOING = "ongoing", "Ongoing"
        PAST = "past", "Completed / previous client"

    title = models.CharField(
        max_length=150,
        help_text="PUBLIC. Never include a client name here unless it is approved.",
    )
    slug = models.SlugField(max_length=150, unique=True)
    category = models.CharField(max_length=20, choices=Category.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PAST)

    client_label = models.CharField(
        max_length=150,
        help_text="PUBLIC generic description, e.g. 'Retail chain, five branches'.",
    )
    client_name = models.CharField(
        max_length=150, blank=True,
        help_text="Real client name. Sent to the website ONLY if 'Client name approved' is ticked.",
    )
    is_client_named = models.BooleanField(
        "Client name approved for public use", default=False,
        help_text="Tick only when the client has given permission to be named.",
    )

    period_text = models.CharField(
        "Period", max_length=100, blank=True,
        help_text="Free text, e.g. 'Started November 2026'.",
    )
    summary = models.CharField(
        max_length=250, help_text="One or two lines, shown on cards."
    )
    details = models.TextField(
        blank=True, help_text="Longer description. Only facts the client has confirmed."
    )

    cover_image = models.ImageField(upload_to="portfolio/covers/", blank=True)
    cover_image_alt = models.CharField(
        "Image description (alt text)", max_length=200, blank=True,
        help_text="Required when an image is uploaded. Describes the image for screen readers.",
    )

    order = models.PositiveSmallIntegerField(default=0, help_text="Lower numbers appear first.")
    is_published = models.BooleanField("Published", default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-created_at"]
        indexes = [
            models.Index(fields=["is_published", "order"], name="portfolio_pub_order_idx"),
        ]

    def __str__(self):
        return self.title

    def clean(self):
        errors = {}
        if self.is_client_named and not self.client_name.strip():
            errors["client_name"] = "Enter the client name, or untick the approval box."
        if self.cover_image and not self.cover_image_alt.strip():
            errors["cover_image_alt"] = "Add a short description of the image."
        if errors:
            raise ValidationError(errors)