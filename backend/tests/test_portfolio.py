import pytest
from django.core.exceptions import ValidationError
from django.urls import reverse

from apps.portfolio.models import PortfolioProject


def test_list_is_paginated_and_hides_unpublished(api_client, make_project):
    make_project("Visible")
    make_project("Hidden", is_published=False)
    data = api_client.get(reverse("portfolio-list")).json()
    assert data["count"] == 1
    assert [p["title"] for p in data["results"]] == ["Visible"]


def test_second_page_exists_after_twelve_projects(api_client, make_project):
    for number in range(13):
        make_project(f"Project {number}", order=number)
    data = api_client.get(reverse("portfolio-list")).json()
    assert data["count"] == 13
    assert len(data["results"]) == 12
    assert data["next"] is not None


def test_unapproved_client_name_never_leaves_the_server(api_client, make_project):
    make_project("Retail", client_name="SECRET CORP", is_client_named=False)
    response = api_client.get(reverse("portfolio-list"))
    assert response.json()["results"][0]["client_name"] is None
    assert "SECRET CORP" not in response.content.decode()


def test_approved_client_name_is_shown(api_client, make_project):
    make_project("Bunjoja", client_name="Bunjoja", is_client_named=True)
    data = api_client.get(reverse("portfolio-list")).json()
    assert data["results"][0]["client_name"] == "Bunjoja"


def test_filter_by_status(api_client, make_project):
    make_project("Now", status=PortfolioProject.Status.ONGOING)
    make_project("Then", status=PortfolioProject.Status.PAST)
    data = api_client.get(reverse("portfolio-list"), {"status": "ongoing"}).json()
    assert [p["title"] for p in data["results"]] == ["Now"]


def test_filter_by_category(api_client, make_project):
    make_project("Mine", category=PortfolioProject.Category.OWN_BRAND)
    make_project("Theirs", category=PortfolioProject.Category.CLIENT_WORK)
    data = api_client.get(reverse("portfolio-list"), {"category": "own_brand"}).json()
    assert [p["title"] for p in data["results"]] == ["Mine"]


def test_unknown_filter_value_returns_nothing_not_an_error(api_client, make_project):
    make_project("Anything")
    response = api_client.get(reverse("portfolio-list"), {"status": "nonsense"})
    assert response.status_code == 200
    assert response.json()["count"] == 0


def test_unpublished_detail_is_404(api_client, make_project):
    make_project("Hidden", is_published=False)
    response = api_client.get(reverse("portfolio-detail", kwargs={"slug": "hidden"}))
    assert response.status_code == 404


def test_named_flag_requires_a_name():
    project = PortfolioProject(
        title="X", slug="x", category="client_work", client_label="L", summary="S",
        is_client_named=True, client_name="   ",
    )
    with pytest.raises(ValidationError) as error:
        project.clean()
    assert "client_name" in error.value.message_dict


def test_uploaded_image_requires_alt_text():
    project = PortfolioProject(
        title="X", slug="x", category="client_work", client_label="L", summary="S",
        cover_image="portfolio/covers/a.jpg", cover_image_alt="",
    )
    with pytest.raises(ValidationError) as error:
        project.clean()
    assert "cover_image_alt" in error.value.message_dict


def test_project_without_image_or_name_is_valid():
    PortfolioProject(
        title="X", slug="x", category="client_work", client_label="L", summary="S"
    ).clean()