"""Public, read-only portfolio endpoints."""
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny

from .models import PortfolioProject
from .serializers import PortfolioProjectSerializer


class PortfolioPagination(PageNumberPagination):
    page_size = 12


class PublishedProjectMixin:
    permission_classes = [AllowAny]
    serializer_class = PortfolioProjectSerializer

    def get_queryset(self):
        return PortfolioProject.objects.filter(is_published=True)


@extend_schema(
    tags=["Portfolio"],
    parameters=[
        OpenApiParameter("status", str, description="Filter: ongoing or past"),
        OpenApiParameter(
            "category", str, description="Filter: client_work, own_brand or concept"
        ),
    ],
)
class PortfolioListView(PublishedProjectMixin, generics.ListAPIView):
    """GET published projects, paginated, with optional filters."""

    pagination_class = PortfolioPagination

    def get_queryset(self):
        queryset = super().get_queryset()
        # Unknown filter values simply match nothing, so no validation errors are needed.
        status = self.request.query_params.get("status")
        category = self.request.query_params.get("category")
        if status:
            queryset = queryset.filter(status=status)
        if category:
            queryset = queryset.filter(category=category)
        return queryset


@extend_schema(tags=["Portfolio"])
class PortfolioDetailView(PublishedProjectMixin, generics.RetrieveAPIView):
    """GET one published project by slug."""

    lookup_field = "slug"