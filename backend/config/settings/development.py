"""Settings for local development on your own computer."""
from .base import *  # noqa: F401,F403

DEBUG = True
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]

# Emails print to the terminal instead of being sent
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
# Browser tests make hundreds of requests in minutes. Production keeps 300/hour.
# The contact form keeps its strict 5/hour in every environment.
REST_FRAMEWORK = {
    **REST_FRAMEWORK,  # noqa: F405
    "DEFAULT_THROTTLE_RATES": {
        **REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"],  # noqa: F405
        "anon": "100000/hour",
    },
}