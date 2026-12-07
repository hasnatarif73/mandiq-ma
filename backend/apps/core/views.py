"""Public, read-only endpoints for site-wide content and health checks."""
import logging

from django.db import connection
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import LegalPage, SiteSettings
from .serializers import LegalPageSerializer, SiteSettingsSerializer

logger = logging.getLogger(__name__)


class SiteSettingsView(APIView):
    """GET the company contact details, social links and approved texts."""

    permission_classes = [AllowAny]

    @extend_schema(responses=SiteSettingsSerializer, tags=["Site"])
    def get(self, request):
        return Response(SiteSettingsSerializer(SiteSettings.load()).data)


class LegalPageDetailView(generics.RetrieveAPIView):
    """GET one legal page by slug (privacy-policy or terms)."""

    permission_classes = [AllowAny]
    serializer_class = LegalPageSerializer
    queryset = LegalPage.objects.all()
    lookup_field = "slug"

    @extend_schema(tags=["Site"])
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class HealthView(APIView):
    """Liveness and database check for Docker, Nginx and monitoring."""

    permission_classes = [AllowAny]
    throttle_classes = []  # health checks poll often; they must never be rate-limited

    @extend_schema(
        tags=["Site"],
        responses={
            200: OpenApiResponse(description="Application and database are working."),
            503: OpenApiResponse(description="Database is unreachable."),
        },
    )
    def get(self, request):
        # Neon may be waking up, or may have dropped an idle connection. Retry once on a
        # fresh connection before reporting a failure, so one slow start is not an outage.
        for attempt in (1, 2):
            try:
                with connection.cursor() as cursor:
                    cursor.execute("SELECT 1")
                return Response({"status": "ok", "database": "ok"})
            except Exception:
                connection.close()  # discard the stale connection
                if attempt == 2:
                    # Details go to the server log only, never to the public response
                    logger.exception("Health check failed: database unreachable")
        return Response(
            {"status": "error", "database": "unreachable"},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )