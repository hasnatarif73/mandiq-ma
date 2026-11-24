"""Root URL configuration."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from django.urls import include, path
from apps.core.seo import robots_txt, sitemap_xml
admin.site.site_header = "MANDIQ.MA Administration"
admin.site.site_title = "MANDIQ.MA Admin"
admin.site.index_title = "Website content"

urlpatterns = [
    path(settings.ADMIN_URL, admin.site.urls),
    path("api/v1/", include("apps.core.urls")),
    path("api/v1/", include("apps.services.urls")),
    path("api/v1/", include("apps.portfolio.urls")),
    path("api/v1/", include("apps.team.urls")),
    path("api/v1/", include("apps.contact.urls")),
    path("sitemap.xml", sitemap_xml, name="sitemap"),
    path("robots.txt", robots_txt, name="robots"),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)