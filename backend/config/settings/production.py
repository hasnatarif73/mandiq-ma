"""Settings for the live server. DEBUG is always off here."""
from .base import *  # noqa: F401,F403
from .checks import validate_production_settings

DEBUG = False
# Render sets this automatically to the service's public hostname
_render_host = env("RENDER_EXTERNAL_HOSTNAME", default="")  # noqa: F405
if _render_host and _render_host not in ALLOWED_HOSTS:  # noqa: F405
    ALLOWED_HOSTS.append(_render_host)  # noqa: F405

# Render's health checks must not be bounced by the HTTPS redirect
SECURE_REDIRECT_EXEMPT = [r"^api/v1/health/$"]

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
REST_FRAMEWORK = {**REST_FRAMEWORK, "NUM_PROXIES": env.int("NUM_PROXIES", default=1)}  # noqa: F405

# The API documentation is for the team, not the public
SPECTACULAR_SETTINGS = {
    **SPECTACULAR_SETTINGS,  # noqa: F405
    "SERVE_PERMISSIONS": ["rest_framework.permissions.IsAdminUser"],
}
# Uploaded images (project photos, CEO photo) live on Cloudinary, because Render's
# free disk is erased on every redeploy. Only active when CLOUDINARY_URL is set.
# The package reads CLOUDINARY_URL from the environment by itself.
if env("CLOUDINARY_URL", default=""):  # noqa: F405
    # Added after django.contrib.staticfiles: correct for media-only use
    INSTALLED_APPS += ["cloudinary_storage", "cloudinary"]  # noqa: F405
    STORAGES["default"] = {"BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage"}  # noqa: F405

# ---- Database connection handling (Neon) ----
# Neon pauses its compute after about 5 minutes without queries, which drops idle
# connections. These settings apply only when a connection string is provided, so
# local development with the DB_* values is untouched.
if env("DATABASE_URL", default=""):  # noqa: F405
    _db = DATABASES["default"]  # noqa: F405
    _options = _db.setdefault("OPTIONS", {})

    _db["CONN_MAX_AGE"] = 30          # short, so connections are recycled well inside the idle window
    _db["CONN_HEALTH_CHECKS"] = True  # test a reused connection first; reconnect if it was dropped
    _options.setdefault("connect_timeout", 15)  # seconds: fail instead of hanging forever

    # Always encrypt. Neon strings already say sslmode=require; this guards against a
    # string pasted without it (or with a weaker mode).
    if _options.get("sslmode") not in ("require", "verify-ca", "verify-full"):
        _options["sslmode"] = "require"

    # A "-pooler" host is PgBouncer in transaction mode, which cannot keep server-side
    # cursors or (to be safe) automatic prepared statements between transactions.
    if "-pooler" in (_db.get("HOST") or ""):
        _db["DISABLE_SERVER_SIDE_CURSORS"] = True
        _options["prepare_threshold"] = None