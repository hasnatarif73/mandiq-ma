"""Site settings, legal pages, health check and public read-only rules."""
from unittest.mock import patch

import pytest
from django.core.exceptions import PermissionDenied
from django.db import IntegrityError, transaction
from django.urls import reverse
from unittest.mock import MagicMock
from apps.core.models import LegalPage, SiteSettings


# ------------------------------------------------------------------ health
def test_health_ok(api_client):
    response = api_client.get(reverse("health"))
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


def test_health_reports_503_without_leaking_details(api_client):
    with patch("apps.core.views.connection") as fake_connection:
        fake_connection.cursor.side_effect = Exception("secret-db-host is down")
        response = api_client.get(reverse("health"))
    assert response.status_code == 503
    assert response.json()["status"] == "error"
    assert "secret-db-host" not in response.content.decode()

def test_health_survives_one_dropped_connection(api_client):
    # First attempt fails (as a connection dropped by a paused database would), second works
    with patch("apps.core.views.connection") as fake_connection:
        fake_connection.cursor.side_effect = [Exception("connection dropped"), MagicMock()]
        response = api_client.get(reverse("health"))
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


# ----------------------------------------------------------- site settings
def test_site_settings_match_the_client_pdf(api_client):
    data = api_client.get(reverse("site-settings")).json()
    assert data["company_name"] == "MANDIQ.MA"
    assert data["tagline"] == "Strategy. Creativity. Growth."
    assert data["phone"] == "+92 371 5613798"
    assert data["whatsapp_number"] == "923715613798"
    assert data["email"] == "mandiq.ma@gmail.com"
    assert data["maps_url"] == "https://maps.app.goo.gl/wee4Wm19zsGz8PSC7"
    assert data["business_hours"] == "Monday to Friday, 10:00 AM to 6:00 PM"


def test_instagram_and_tiktok_are_different_handles(api_client):
    data = api_client.get(reverse("site-settings")).json()
    assert data["instagram_url"].endswith("/mandiq.ma")
    assert data["tiktok_url"].endswith("/@mandiq7")
    assert data["instagram_url"] != data["tiktok_url"]


def test_draft_texts_are_hidden_by_default(api_client):
    data = api_client.get(reverse("site-settings")).json()
    assert data["about_text"] is None
    assert data["mission_text"] is None
    assert data["vision_text"] is None


def test_mission_and_vision_appear_only_when_approved(api_client):
    settings_row = SiteSettings.load()
    settings_row.mission_vision_approved = True
    settings_row.save()
    data = api_client.get(reverse("site-settings")).json()
    assert data["mission_text"]
    assert data["vision_text"]
    assert data["about_text"] is None  # has its own approval switch


def test_about_text_appears_only_when_approved(api_client):
    settings_row = SiteSettings.load()
    settings_row.about_approved = True
    settings_row.save()
    data = api_client.get(reverse("site-settings")).json()
    assert data["about_text"]
    assert data["mission_text"] is None


def test_site_settings_is_a_singleton():
    SiteSettings.load()
    SiteSettings.load()
    SiteSettings(company_name="Other").save()
    assert SiteSettings.objects.count() == 1
    assert SiteSettings.objects.get().pk == 1


def test_site_settings_cannot_be_deleted():
    with pytest.raises(PermissionDenied):
        SiteSettings.load().delete()


def test_database_itself_rejects_a_second_settings_row():
    with pytest.raises(IntegrityError):
        with transaction.atomic():
            # bulk_create skips our save() override, so only the database constraint stops this
            SiteSettings.objects.bulk_create([SiteSettings(pk=2)])


# ------------------------------------------------------------- legal pages
def test_legal_page_exposes_the_draft_flag(api_client):
    LegalPage.objects.create(slug="privacy-policy", title="Privacy Policy", body="Body")
    response = api_client.get(reverse("legal-page", kwargs={"slug": "privacy-policy"}))
    assert response.status_code == 200
    assert response.json()["is_draft"] is True


def test_unknown_legal_page_returns_404(api_client):
    response = api_client.get(reverse("legal-page", kwargs={"slug": "terms"}))
    assert response.status_code == 404


# ------------------------------------------------ public API is read-only
@pytest.mark.parametrize(
    "url_name", ["health", "site-settings", "service-list", "portfolio-list", "team-list"]
)
@pytest.mark.parametrize("method", ["post", "put", "patch", "delete"])
def test_public_endpoints_reject_writes(api_client, url_name, method):
    response = getattr(api_client, method)(reverse(url_name), {}, format="json")
    assert response.status_code == 405


def test_api_is_locked_down_unless_a_view_opts_in():
    from django.conf import settings

    assert settings.REST_FRAMEWORK["DEFAULT_PERMISSION_CLASSES"] == [
        "rest_framework.permissions.IsAdminUser"
    ]