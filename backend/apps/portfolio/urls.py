from django.urls import path

from .views import PortfolioDetailView, PortfolioListView

urlpatterns = [
    path("portfolio/", PortfolioListView.as_view(), name="portfolio-list"),
    path("portfolio/<slug:slug>/", PortfolioDetailView.as_view(), name="portfolio-detail"),
]