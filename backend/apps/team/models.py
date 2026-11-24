"""Leadership profiles shown on the Leadership page and the Home page."""
from django.core.exceptions import ValidationError
from django.db import models


class TeamMember(models.Model):
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=100, help_text="e.g. CEO, MANDIQ.MA")
    bio = models.TextField(
        blank=True,
        help_text="Optional. Only text the person has approved. Leave empty if unsure.",
    )
    photo = models.ImageField(upload_to="team/photos/", blank=True)
    photo_alt = models.CharField(
        "Photo description (alt text)", max_length=200, blank=True,
        help_text="Required when a photo is uploaded. Describes the photo for screen readers.",
    )
    order = models.PositiveSmallIntegerField(default=0, help_text="Lower numbers appear first.")
    is_published = models.BooleanField("Published", default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "name"]
        indexes = [
            models.Index(fields=["is_published", "order"], name="team_pub_order_idx"),
        ]

    def __str__(self):
        return f"{self.name} ({self.role})"

    def clean(self):
        if self.photo and not self.photo_alt.strip():
            raise ValidationError({"photo_alt": "Add a short description of the photo."})


class TeamMemberCredential(models.Model):
    """One education or experience row, e.g. 'Marketing Intern, Bayer AG, 2024'."""

    class Kind(models.TextChoices):
        EDUCATION = "education", "Education"
        EXPERIENCE = "experience", "Experience"

    member = models.ForeignKey(
        TeamMember, on_delete=models.CASCADE, related_name="credentials"
    )
    kind = models.CharField(max_length=20, choices=Kind.choices)
    title = models.CharField(
        max_length=200,
        help_text="Degree or job title, e.g. 'Marketing Intern'.",
    )
    organisation = models.CharField(max_length=200)
    period_text = models.CharField(
        "Period", max_length=100, blank=True,
        help_text="Free text, e.g. '2024' or 'February to July 2026'.",
    )
    order = models.PositiveSmallIntegerField(
        default=0, help_text="Lower numbers appear first within each group."
    )

    class Meta:
        ordering = ["kind", "order", "id"]
        verbose_name = "Credential"
        verbose_name_plural = "Credentials"

    def __str__(self):
        return f"{self.title}, {self.organisation}"