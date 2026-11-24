"""Contact form submissions."""
from django.core.validators import RegexValidator
from django.db import models


class ContactMessage(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "New"
        READ = "read", "Read"
        REPLIED = "replied", "Replied"

    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(
        max_length=20, blank=True,
        validators=[RegexValidator(
            r"^[0-9+\-\s()]{7,20}$",
            "Enter a valid phone number (digits, spaces, +, - and brackets only).",
        )],
    )
    company = models.CharField(max_length=150, blank=True)
    service_of_interest = models.ForeignKey(
        "services.Service",
        on_delete=models.SET_NULL,  # deleting a service must not delete enquiries
        null=True, blank=True,
        related_name="contact_messages",
        verbose_name="Service of interest",
    )
    message = models.TextField()

    # Technical details, kept for spam investigation. Never shown publicly.
    ip_address = models.GenericIPAddressField("IP address", null=True, blank=True)
    user_agent = models.CharField(max_length=300, blank=True)

    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.NEW
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact message"
        verbose_name_plural = "Contact messages"
        indexes = [
            models.Index(fields=["status", "-created_at"], name="contact_status_created_idx"),
        ]

    def __str__(self):
        return f"{self.name} ({self.created_at:%Y-%m-%d %H:%M})"