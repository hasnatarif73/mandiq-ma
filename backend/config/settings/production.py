"""Settings for the live server. DEBUG is always off here."""
from .base import *  # noqa: F401,F403
from .checks import validate_production_settings

DEBUG = False

# Refuse to start with a placeholder secret key or an unsafe host list
validate_production_settings(SECRET_KEY, ALLOWED_HOSTS)  # noqa: F405

# Nginx terminates HTTPS and forwards this header to Django.
# Nginx MUST set it itself and never pass on the visitor's value (Phase 7).
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = env.bool("SECURE_SSL_REDIRECT", default=True)  # noqa: F405

SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# HSTS tells browsers to use HTTPS only. Start low and raise it to 31536000
# (one year) once HTTPS is confirmed working. Subdomains are included, so every
# subdomain of the domain must also support HTTPS.
SECURE_HSTS_SECONDS = env.int("SECURE_HSTS_SECONDS", default=3600)  # noqa: F405
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"
    },
}

# Exactly one proxy (Nginx) sits in front of Gunicorn, so the rate limit uses
# the real visitor IP from X-Forwarded-For.
REST_FRAMEWORK = {**REST_FRAMEWORK, "NUM_PROXIES": 1}  # noqa: F405

# The API documentation is for the team, not the public
SPECTACULAR_SETTINGS = {
    **SPECTACULAR_SETTINGS,  # noqa: F405
    "SERVE_PERMISSIONS": ["rest_framework.permissions.IsAdminUser"],
}