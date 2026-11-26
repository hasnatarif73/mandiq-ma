import importlib

import pytest
from django.core.exceptions import ImproperlyConfigured

from config.settings.checks import validate_production_settings

GOOD_KEY = "x7Qp" * 15  # 60 characters


@pytest.fixture
def production(monkeypatch):
    # Known-good values, so the tests never depend on the developer's own .env
    monkeypatch.setenv("DJANGO_SECRET_KEY", GOOD_KEY)
    monkeypatch.setenv("DJANGO_ALLOWED_HOSTS", "example.com")
    monkeypatch.delenv("SECURE_SSL_REDIRECT", raising=False)
    monkeypatch.delenv("SECURE_HSTS_SECONDS", raising=False)
    import config.settings.production as module

    return importlib.reload(module)


def test_a_strong_key_and_real_hosts_are_accepted():
    validate_production_settings(GOOD_KEY, ["example.com"])


@pytest.mark.parametrize(
    "key, hosts",
    [
        ("short", ["example.com"]),
        ("change-me" + "a" * 60, ["example.com"]),
        ("django-insecure-" + "a" * 60, ["example.com"]),
        (GOOD_KEY, []),
        (GOOD_KEY, ["*"]),
        (GOOD_KEY, ["example.com", "*"]),
    ],
)
def test_unsafe_configuration_stops_start_up(key, hosts):
    with pytest.raises(ImproperlyConfigured):
        validate_production_settings(key, hosts)


def test_production_turns_everything_on(production):
    assert production.DEBUG is False
    assert production.SECURE_SSL_REDIRECT is True
    assert production.SESSION_COOKIE_SECURE is True
    assert production.CSRF_COOKIE_SECURE is True
    assert production.SECURE_HSTS_SECONDS > 0
    assert production.SECURE_PROXY_SSL_HEADER == ("HTTP_X_FORWARDED_PROTO", "https")
    assert production.X_FRAME_OPTIONS == "DENY"


def test_production_rate_limits(production):
    rates = production.REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]
    assert rates["contact"] == "5/hour"  # the strict limit is never loosened
    assert rates["anon"] == "1200/hour"  # the development override is not applied here
    assert production.REST_FRAMEWORK["NUM_PROXIES"] == 1


def test_api_docs_are_staff_only_in_production(production):
    assert production.SPECTACULAR_SETTINGS["SERVE_PERMISSIONS"] == ["rest_framework.permissions.IsAdminUser"]