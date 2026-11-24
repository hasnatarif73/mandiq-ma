"""Service offerings shown on the Home, Services and Contact pages."""
from django.db import models


class Service(models.Model):
    title = models.CharField(max_length=100)
    slug = models.SlugField(
        max_length=100, unique=True,
        help_text="Used in the page address, e.g. social-media-management.",
    )
    short_description = models.CharField(
        max_length=200,
        help_text="One line, shown on cards on the Home page.",
    )
    description = models.TextField(help_text="Full description shown on the Services page.")
    icon_name = models.CharField(
        max_length=50, blank=True,
        help_text="Name of a Lucide icon, e.g. 'megaphone'. The website falls back to a default icon if unknown.",
    )
    order = models.PositiveSmallIntegerField(
        default=0, help_text="Lower numbers appear first."
    )
    is_published = models.BooleanField(
        "Published", default=True,
        help_text="Untick to hide this service from the website.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "title"]
        indexes = [
            models.Index(fields=["is_published", "order"], name="service_pub_order_idx"),
        ]

    def __str__(self):
        return self.title


class ServiceBenefit(models.Model):
    service = models.ForeignKey(
        Service, on_delete=models.CASCADE, related_name="benefits"
    )
    text = models.CharField(max_length=200)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Benefit"
        verbose_name_plural = "Benefits"

    def __str__(self):
        return self.text