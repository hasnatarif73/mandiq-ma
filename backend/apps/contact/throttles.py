from django.core.cache import caches
from rest_framework.throttling import AnonRateThrottle


class ContactRateThrottle(AnonRateThrottle):
    """5 submissions per hour per IP (the rate is 'contact' in settings)."""

    scope = "contact"
    cache = caches["throttle"]  # the PostgreSQL-backed cache, shared by all workers