from django.urls import path

from .views import HealthView, LegalPageDetailView, SiteSettingsView

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("site-settings/", SiteSettingsView.as_view(), name="site-settings"),
    path("legal/<slug:slug>/", LegalPageDetailView.as_view(), name="legal-page"),
]