"""Shared pytest fixtures."""
import pytest
from django.core.cache import caches
from django.utils.text import slugify
from rest_framework.test import APIClient

from apps.portfolio.models import PortfolioProject
from apps.services.models import Service


@pytest.fixture(autouse=True)
def clear_caches(db):
    """Start every test with empty rate-limit counters."""
    caches["default"].clear()
    caches["throttle"].clear()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def admin_base(settings):
    """The admin address, e.g. /admin/ (it comes from DJANGO_ADMIN_URL)."""
    return "/" + settings.ADMIN_URL


@pytest.fixture
def make_service():
    def _make(title="Test Service", **kwargs):
        kwargs.setdefault("slug", slugify(title))
        kwargs.setdefault("short_description", "Short text")
        kwargs.setdefault("description", "Long text")
        return Service.objects.create(title=title, **kwargs)

    return _make


@pytest.fixture
def make_project():
    def _make(title="Test Project", **kwargs):
        kwargs.setdefault("slug", slugify(title))
        kwargs.setdefault("category", PortfolioProject.Category.CLIENT_WORK)
        kwargs.setdefault("client_label", "Test label")
        kwargs.setdefault("summary", "Test summary")
        return PortfolioProject.objects.create(title=title, **kwargs)

    return _make