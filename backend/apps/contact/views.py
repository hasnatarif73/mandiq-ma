"""Public contact form endpoint."""
import logging

from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import BaseThrottle
from rest_framework.views import APIView

from . import services
from .serializers import ContactMessageSerializer
from .throttles import ContactRateThrottle

logger = logging.getLogger(__name__)

SUCCESS_RESPONSE = {"detail": "Thank you. Your message has been received and we will get back to you soon."}


class ContactCreateView(APIView):
    """POST a contact form submission."""

    permission_classes = [AllowAny]
    # No session authentication: this endpoint is anonymous, so a logged-in
    # admin's session must not trigger CSRF checks on it.
    authentication_classes = []
    throttle_classes = [ContactRateThrottle]

    @extend_schema(
        tags=["Contact"],
        request=ContactMessageSerializer,
        responses={
            201: OpenApiResponse(description="Message received."),
            400: OpenApiResponse(description="Validation errors, keyed by field name."),
            429: OpenApiResponse(description="Too many submissions from this address."),
        },
    )
    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)

        # Honeypot: a filled hidden field means a bot. Pretend it worked,
        # but save nothing and send nothing.
        if data.pop("website", ""):
            logger.warning("Honeypot triggered; submission discarded")
            return Response(SUCCESS_RESPONSE, status=status.HTTP_201_CREATED)

        # get_ident() honours the NUM_PROXIES setting, so it is the real client IP
        # in production and cannot be spoofed with a fake X-Forwarded-For header.
        ip_address = BaseThrottle().get_ident(request)
        user_agent = request.META.get("HTTP_USER_AGENT", "")

        services.create_contact_message(data, ip_address, user_agent)
        return Response(SUCCESS_RESPONSE, status=status.HTTP_201_CREATED)