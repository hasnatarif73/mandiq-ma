"""Django Admin access and the rules we configured."""
from apps.contact.models import ContactMessage
from apps.core.models import SiteSettings


def make_message(**kwargs):
    kwargs.setdefault("name", "Jane Doe")
    kwargs.setdefault("email", "jane@example.com")
    kwargs.setdefault("message", "Hello there, I have a question.")
    return ContactMessage.objects.create(**kwargs)


def test_anonymous_visitor_is_sent_to_the_login_page(client, admin_base):
    response = client.get(admin_base)
    assert response.status_code == 302
    assert "login" in response.url


def test_non_staff_user_cannot_enter_the_admin(client, admin_base, django_user_model):
    user = django_user_model.objects.create_user("visitor", password="not-staff-pass-123")
    client.force_login(user)
    response = client.get(admin_base)
    assert response.status_code == 302
    assert "login" in response.url


def test_superuser_can_open_the_admin(admin_client, admin_base):
    assert admin_client.get(admin_base).status_code == 200


def test_messages_cannot_be_added_by_hand(admin_client, admin_base):
    response = admin_client.get(admin_base + "contact/contactmessage/add/")
    assert response.status_code == 403


def test_message_list_supports_search(admin_client, admin_base):
    make_message(name="Findable Person")
    make_message(name="Someone Else", email="else@example.com")
    response = admin_client.get(admin_base + "contact/contactmessage/", {"q": "Findable"})
    assert response.status_code == 200
    assert "Findable Person" in response.content.decode()
    assert "Someone Else" not in response.content.decode()


def test_visitor_data_is_read_only_but_status_can_change(admin_client, admin_base):
    message = make_message()
    admin_client.post(
        f"{admin_base}contact/contactmessage/{message.pk}/change/",
        {"name": "Hacked", "status": "read"},
    )
    message.refresh_from_db()
    assert message.name == "Jane Doe"
    assert message.status == "read"


def test_mark_as_read_action(admin_client, admin_base):
    message = make_message()
    admin_client.post(
        admin_base + "contact/contactmessage/",
        {"action": "mark_as_read", "_selected_action": [message.pk], "index": 0},
    )
    message.refresh_from_db()
    assert message.status == ContactMessage.Status.READ


def test_site_settings_list_goes_straight_to_the_form(admin_client, admin_base):
    response = admin_client.get(admin_base + "core/sitesettings/")
    assert response.status_code == 302
    assert response.url.endswith("/core/sitesettings/1/change/")


def test_site_settings_cannot_be_added_again_or_deleted(admin_client, admin_base):
    SiteSettings.load()
    assert admin_client.get(admin_base + "core/sitesettings/add/").status_code == 403
    assert admin_client.get(admin_base + "core/sitesettings/1/delete/").status_code == 403