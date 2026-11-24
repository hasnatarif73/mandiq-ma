import pytest
from django.db import IntegrityError, transaction
from django.urls import reverse

from apps.services.models import ServiceBenefit


def test_list_returns_only_published_services_in_order(api_client, make_service):
    make_service("Second", order=2)
    make_service("First", order=1)
    make_service("Hidden", order=0, is_published=False)
    response = api_client.get(reverse("service-list"))
    assert response.status_code == 200
    assert [s["title"] for s in response.json()] == ["First", "Second"]


def test_benefits_are_plain_strings_in_display_order(api_client, make_service):
    service = make_service("Strategy")
    ServiceBenefit.objects.create(service=service, text="Second benefit", order=2)
    ServiceBenefit.objects.create(service=service, text="First benefit", order=1)
    data = api_client.get(reverse("service-list")).json()
    assert data[0]["benefits"] == ["First benefit", "Second benefit"]


def test_detail_by_slug(api_client, make_service):
    make_service("Paid Advertising")
    response = api_client.get(reverse("service-detail", kwargs={"slug": "paid-advertising"}))
    assert response.status_code == 200
    assert response.json()["title"] == "Paid Advertising"


def test_unpublished_service_detail_is_404(api_client, make_service):
    make_service("Hidden", is_published=False)
    response = api_client.get(reverse("service-detail", kwargs={"slug": "hidden"}))
    assert response.status_code == 404


def test_list_does_not_run_one_query_per_service(
    api_client, make_service, django_assert_max_num_queries
):
    for number in range(7):
        service = make_service(f"Service {number}")
        ServiceBenefit.objects.create(service=service, text="Benefit", order=1)
    with django_assert_max_num_queries(3):
        api_client.get(reverse("service-list"))


def test_slug_must_be_unique(make_service):
    make_service("Same", slug="same")
    with pytest.raises(IntegrityError):
        with transaction.atomic():
            make_service("Same again", slug="same")