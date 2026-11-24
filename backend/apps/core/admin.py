from django.contrib import admin
from django.shortcuts import redirect
from django.urls import reverse

from .models import LegalPage, SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    """One settings record: no 'add' button once it exists, and no delete."""

    readonly_fields = ["updated_at"]
    fieldsets = [
        ("Company", {"fields": ["company_name", "tagline", "short_intro"]}),
        ("Contact details", {
            "fields": ["phone", "whatsapp_number", "email", "address",
                       "maps_url", "business_hours"],
        }),
        ("Social media", {
            "fields": ["instagram_url", "linkedin_url", "tiktok_url", "facebook_url"],
        }),
        ("About us (draft until approved)", {
            "fields": ["about_text", "about_approved"],
        }),
        ("Mission and vision (draft until approved)", {
            "fields": ["mission_text", "vision_text", "mission_vision_approved"],
        }),
        ("Info", {"fields": ["updated_at"]}),
    ]

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        # Skip the one-item list and go straight to the edit form
        obj = SiteSettings.load()
        return redirect(reverse("admin:core_sitesettings_change", args=[obj.pk]))


@admin.register(LegalPage)
class LegalPageAdmin(admin.ModelAdmin):
    list_display = ["title", "slug", "is_draft", "updated_at"]
    list_filter = ["is_draft"]
    search_fields = ["title", "body"]
    list_per_page = 25
    readonly_fields = ["updated_at"]