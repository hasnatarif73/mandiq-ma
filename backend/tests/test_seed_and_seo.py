"""The seed command, sitemap, robots and the API schema."""
import re
from io import StringIO

from django.core.management import call_command
from django.urls import reverse

from apps.core.models import LegalPage, SiteSettings
from apps.portfolio.models import PortfolioProject
from apps.services.models import Service, ServiceBenefit
from apps.team.models import TeamMember, TeamMemberCredential

PDF_SERVICES = [
    "Social Media Management", "Marketing Strategy", "Paid Advertising",
    "Website Design and Development", "Google Business Profile",
    "WhatsApp Business Catalogue", "LinkedIn Presence",
]


def run_seed(*args):
    output = StringIO()
    call_command("seed_content", *args, stdout=output)
    return output.getvalue()


# -------------------------------------------------------------------- seed
def test_seed_creates_the_content_from_the_pdf():
    run_seed()
    assert list(Service.objects.values_list("title", flat=True)) == PDF_SERVICES
    assert PortfolioProject.objects.count() == 4
    assert TeamMember.objects.count() == 1
    assert TeamMemberCredential.objects.count() == 4
    assert LegalPage.objects.count() == 2
    assert not Service.objects.filter(benefits__isnull=True).exists()


def test_seed_is_safe_to_run_twice():
    run_seed()
    second = run_seed()
    assert "Created: 0 services, 0 portfolio entries, 0 team members, 0 legal pages" in second
    assert Service.objects.count() == 7
    assert ServiceBenefit.objects.filter(service__slug="marketing-strategy").count() == 3


def test_seed_keeps_edits_made_in_the_admin():
    run_seed()
    service = Service.objects.get(slug="marketing-strategy")
    service.description = "Edited by the client"
    service.save()
    ServiceBenefit.objects.create(service=service, text="Client added", order=9)
    run_seed()
    service.refresh_from_db()
    assert service.description == "Edited by the client"
    assert service.benefits.filter(text="Client added").exists()


def test_overwrite_resets_records_to_the_pdf_text():
    run_seed()
    Service.objects.filter(slug="marketing-strategy").update(description="Edited")
    run_seed("--overwrite")
    description = Service.objects.get(slug="marketing-strategy").description
    assert description == "A clear plan for who to reach, what to say and how to measure it."


def test_seed_never_changes_approval_flags():
    settings_row = SiteSettings.load()
    settings_row.mission_vision_approved = True
    settings_row.save()
    run_seed("--overwrite")
    settings_row.refresh_from_db()
    assert settings_row.mission_vision_approved is True
    assert settings_row.about_approved is False


def test_seeded_legal_pages_stay_drafts():
    run_seed("--overwrite")
    assert LegalPage.objects.filter(is_draft=False).count() == 0


def test_drafts_stay_hidden_after_seeding(api_client):
    run_seed()
    data = api_client.get(reverse("site-settings")).json()
    assert data["about_text"] is None
    assert data["mission_text"] is None
    assert data["vision_text"] is None


def test_retail_chain_stays_unnamed_and_bunjoja_is_named(api_client):
    run_seed()
    response = api_client.get(reverse("portfolio-list"))
    text = response.content.decode()
    assert "Smart Cash" not in text
    by_slug = {p["slug"]: p for p in response.json()["results"]}
    assert by_slug["retail-chain-social-media"]["client_name"] is None
    assert by_slug["bunjoja-narowal"]["client_name"] == "Bunjoja"
    assert by_slug["bunjoja-narowal"]["status"] == "ongoing"


def test_leadership_profile_matches_the_pdf(api_client):
    run_seed()
    member = api_client.get(reverse("team-list")).json()[0]
    assert member["name"] == "M. Abdullah Ejazi"
    assert member["bio"] == ""
    organisations = [c["organisation"] for c in member["credentials"]]
    assert organisations == ["Lahore School of Economics", "Oritale", "Bayer AG", "CERP"]


# --------------------------------------------------------------------- SEO
def test_sitemap_lists_the_six_public_pages(client, settings):
    response = client.get(reverse("sitemap"))
    assert response.status_code == 200
    assert "xml" in response["Content-Type"]
    locations = re.findall(r"<loc>(.*?)</loc>", response.content.decode())
    assert len(locations) == 6
    assert all(loc.startswith(settings.SITE_URL) for loc in locations)
    assert not any("privacy" in loc or "terms" in loc for loc in locations)


def test_robots_txt_does_not_reveal_the_admin_path(client, settings):
    text = client.get(reverse("robots")).content.decode()
    assert "Disallow: /api/" in text
    assert f"Sitemap: {settings.SITE_URL}/sitemap.xml" in text
    assert settings.ADMIN_URL.strip("/") not in text


def test_sitemap_and_robots_are_read_only(client):
    assert client.post(reverse("sitemap")).status_code == 405
    assert client.post(reverse("robots")).status_code == 405


def test_api_schema_and_docs_load(client):
    assert client.get(reverse("schema")).status_code == 200
    assert client.get(reverse("docs")).status_code == 200