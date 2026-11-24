"""Settings for the live server. DEBUG is always off here."""
from .base import *  # noqa: F401,F403

DEBUG = False

# Nginx terminates HTTPS and forwards this header to Django
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env.bool("SECURE_SSL_REDIRECT", default=True)

SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# HSTS tells browsers to use HTTPS only. Start with a low value and raise it
# to 31536000 (one year) once HTTPS is confirmed working.
SECURE_HSTS_SECONDS = env.int("SECURE_HSTS_SECONDS", default=3600)
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"
    },
}

# Nginx sits in front of Gunicorn and adds the visitor's real IP to the
# X-Forwarded-For header. Telling DRF there is exactly one proxy makes the
# rate limit use that real IP. Without it, every visitor would look like
# Nginx and share one limit. We configure Nginx to match in Phase 7.
REST_FRAMEWORK = {**REST_FRAMEWORK, "NUM_PROXIES": 1}  # noqa: F405