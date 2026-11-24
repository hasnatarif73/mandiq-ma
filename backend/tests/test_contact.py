"""Contact form: validation, storage, spam protection and email."""
from unittest.mock import patch

import pytest
from django.core.mail import EmailMessage
from django.urls import reverse
from rest_framework.test import APIClient

from apps.contact.models import ContactMessage


@pytest.fixture
def url():
    return reverse("contact")


@pytest.fixture
def payload():
    return {
        "name": "Test User",
        "email": "test@example.com",
        "message": "This is a test message for the form.",
    }


# ------------------------------------------------------------ happy path
def test_valid_submission_is_saved(api_client, url, payload):
    response = api_client.post(
        url, {**payload, "phone": "+92 300 1234567", "company": "Acme"},
        format="json", HTTP_USER_AGENT="pytest-agent",
    )
    assert response.status_code == 201
    saved = ContactMessage.objects.get()
    assert saved.name == "Test User"
    assert saved.phone == "+92 300 1234567"
    assert saved.status == ContactMessage.Status.NEW
    assert saved.ip_address == "127.0.0.1"
    assert saved.user_agent == "pytest-agent"


def test_response_never_echoes_submitted_data(api_client, url, payload):
    response = api_client.post(url, payload, format="json")
    assert list(response.json().keys()) == ["detail"]
    assert "test@example.com" not in response.content.decode()


def test_published_service_can_be_chosen(api_client, url, payload, make_service):
    service = make_service("Marketing Strategy")
    api_client.post(url, {**payload, "service_of_interest": service.pk}, format="json")
    assert ContactMessage.objects.get().service_of_interest == service


def test_unpublished_service_is_rejected(api_client, url, payload, make_service):
    hidden = make_service("Hidden", is_published=False)
    response = api_client.post(url, {**payload, "service_of_interest": hidden.pk}, format="json")
    assert response.status_code == 400
    assert "service_of_interest" in response.json()


def test_unknown_service_is_rejected(api_client, url, payload):
    response = api_client.post(url, {**payload, "service_of_interest": 99999}, format="json")
    assert response.status_code == 400


def test_deleting_a_service_keeps_the_enquiry(api_client, url, payload, make_service):
    service = make_service("Temporary")
    api_client.post(url, {**payload, "service_of_interest": service.pk}, format="json")
    service.delete()
    assert ContactMessage.objects.get().service_of_interest is None


# ------------------------------------------------------------ validation
@pytest.mark.parametrize(
    "changes, bad_field",
    [
        ({"name": ""}, "name"),
        ({"name": "A"}, "name"),
        ({"name": "   "}, "name"),
        ({"email": "not-an-email"}, "email"),
        ({"email": ""}, "email"),
        ({"message": ""}, "message"),
        ({"message": "short"}, "message"),
        ({"message": "x" * 3001}, "message"),
        ({"phone": "abc-not-a-phone"}, "phone"),
    ],
)
def test_invalid_input_is_rejected_and_not_saved(api_client, url, payload, changes, bad_field):
    response = api_client.post(url, {**payload, **changes}, format="json")
    assert response.status_code == 400
    assert bad_field in response.json()
    assert ContactMessage.objects.count() == 0


def test_line_breaks_in_the_name_are_collapsed(api_client, url, payload):
    api_client.post(url, {**payload, "name": "Jane\n   Doe"}, format="json")
    assert ContactMessage.objects.get().name == "Jane Doe"


def test_form_encoded_data_is_not_accepted(api_client, url):
    response = api_client.post(url, {"name": "x"}, format="multipart")
    assert response.status_code == 415


def test_get_is_not_allowed(api_client, url):
    assert api_client.get(url).status_code == 405


# -------------------------------------------------------- spam protection
def test_honeypot_looks_like_success_but_saves_nothing(api_client, url, payload):
    response = api_client.post(url, {**payload, "website": "http://spam.example"}, format="json")
    assert response.status_code == 201
    assert ContactMessage.objects.count() == 0


def test_rate_limit_blocks_the_sixth_request(api_client, url, payload):
    codes = [api_client.post(url, payload, format="json").status_code for _ in range(6)]
    assert codes == [201, 201, 201, 201, 201, 429]
    assert ContactMessage.objects.count() == 5


def test_rate_limit_is_per_ip_address(api_client, url, payload):
    for _ in range(6):
        api_client.post(url, payload, format="json")
    other = api_client.post(url, payload, format="json", REMOTE_ADDR="10.0.0.2")
    assert other.status_code == 201


def test_logged_in_admin_is_not_blocked_by_csrf(url, payload, admin_user):
    client = APIClient(enforce_csrf_checks=True)
    client.force_login(admin_user)
    assert client.post(url, payload, format="json").status_code == 201


# ------------------------------------------------------- email notification
def test_no_email_when_notifications_are_not_configured(api_client, url, payload, mailoutbox, settings):
    settings.CONTACT_NOTIFY_EMAIL = ""
    api_client.post(url, payload, format="json")
    assert len(mailoutbox) == 0


def test_email_is_built_correctly_when_configured(api_client, url, payload, mailoutbox, settings):
    settings.CONTACT_NOTIFY_EMAIL = "owner@example.com"
    api_client.post(url, payload, format="json")
    assert len(mailoutbox) == 1
    mail = mailoutbox[0]
    assert mail.to == ["owner@example.com"]
    assert mail.reply_to == ["test@example.com"]
    assert mail.subject == "New website enquiry from Test User"
    assert "This is a test message for the form." in mail.body


def test_header_injection_through_the_name_is_blocked(api_client, url, payload, mailoutbox, settings):
    settings.CONTACT_NOTIFY_EMAIL = "owner@example.com"
    api_client.post(url, {**payload, "name": "Jane\nBcc: evil@example.com"}, format="json")
    mail = mailoutbox[0]
    assert "\n" not in mail.subject
    assert mail.bcc == []


def test_honeypot_sends_no_email(api_client, url, payload, mailoutbox, settings):
    settings.CONTACT_NOTIFY_EMAIL = "owner@example.com"
    api_client.post(url, {**payload, "website": "http://spam.example"}, format="json")
    assert len(mailoutbox) == 0


def test_email_failure_never_loses_the_message(api_client, url, payload, settings):
    settings.CONTACT_NOTIFY_EMAIL = "owner@example.com"
    with patch.object(EmailMessage, "send", side_effect=OSError("smtp is down")):
        response = api_client.post(url, payload, format="json")
    assert response.status_code == 201
    assert ContactMessage.objects.count() == 1