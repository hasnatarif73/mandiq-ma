"""Public, read-only service endpoints."""
from drf_spectacular.utils import extend_schema
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Service
from .serializers import ServiceSerializer


class PublishedServiceMixin:
    """Shared rules: public access, published services only, no N+1 queries."""

    permission_classes = [AllowAny]
    serializer_class = ServiceSerializer
    pagination_class = None  # only seven items, so one page is enough

    def get_queryset(self):
        # prefetch_related loads all benefits in one extra query
        # instead of one query per service.
        return Service.objects.filter(is_published=True).prefetch_related("benefits")


@extend_schema(tags=["Services"])
class ServiceListView(PublishedServiceMixin, generics.ListAPIView):
    """GET all published services, in display order."""


@extend_schema(tags=["Services"])
class ServiceDetailView(PublishedServiceMixin, generics.RetrieveAPIView):
    """GET one published service by slug."""

    lookup_field = "slug"