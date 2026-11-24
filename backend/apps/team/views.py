"""Public, read-only team endpoint."""
from drf_spectacular.utils import extend_schema
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import TeamMember
from .serializers import TeamMemberSerializer


@extend_schema(tags=["Team"])
class TeamMemberListView(generics.ListAPIView):
    """GET all published team members, with their education and experience."""

    permission_classes = [AllowAny]
    serializer_class = TeamMemberSerializer
    pagination_class = None  # a handful of people, so no pages

    def get_queryset(self):
        return TeamMember.objects.filter(is_published=True).prefetch_related("credentials")