"""sitemap.xml and robots.txt, built from the public site address."""
from xml.sax.saxutils import escape

from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.http import require_safe

# The React routes that search engines should index. The legal pages are left
# out while they are drafts.
PUBLIC_PATHS = ["/", "/about", "/services", "/work", "/leadership", "/contact"]


@require_safe
def sitemap_xml(request):
    entries = "".join(
        f"  <url><loc>{escape(settings.SITE_URL + path)}</loc></url>\n"
        for path in PUBLIC_PATHS
    )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{entries}"
        "</urlset>\n"
    )
    return HttpResponse(xml, content_type="application/xml")


@require_safe
def robots_txt(request):
    # The admin URL is intentionally not listed: robots.txt is public and
    # naming it would reveal the non-default path.
    text = (
        "User-agent: *\n"
        "Allow: /\n"
        "Disallow: /api/\n"
        "\n"
        f"Sitemap: {settings.SITE_URL}/sitemap.xml\n"
    )
    return HttpResponse(text, content_type="text/plain")