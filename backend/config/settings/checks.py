"""Start-up checks that stop Django from running in production with an unsafe configuration."""
from django.core.exceptions import ImproperlyConfigured

PLACEHOLDER_MARKERS = ("change-me", "django-insecure", "paste-the-generated-key")


def validate_production_settings(secret_key, allowed_hosts):
    problems = []
    if len(secret_key) < 50 or any(marker in secret_key.lower() for marker in PLACEHOLDER_MARKERS):
        problems.append("DJANGO_SECRET_KEY is missing, too short, or still a placeholder.")
    if not allowed_hosts:
        problems.append("DJANGO_ALLOWED_HOSTS is empty.")
    if "*" in allowed_hosts:
        problems.append("DJANGO_ALLOWED_HOSTS must not contain '*'.")
    if problems:
        raise ImproperlyConfigured("Unsafe production configuration: " + " ".join(problems))