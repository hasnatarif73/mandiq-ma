"""Settings for local development on your own computer."""
from .base import *  # noqa: F401,F403

DEBUG = True
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]

# Emails print to the terminal instead of being sent
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"