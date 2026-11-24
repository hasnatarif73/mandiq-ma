from django.contrib import admin

from .models import PortfolioProject


@admin.register(PortfolioProject)
class PortfolioProjectAdmin(admin.ModelAdmin):
    list_display = [
        "title", "category", "status", "client_label",
        "is_client_named", "order", "is_published", "updated_at",
    ]
    list_editable = ["order", "is_published"]
    list_filter = ["category", "status", "is_published", "is_client_named"]
    search_fields = ["title", "client_label", "summary", "details"]
    prepopulated_fields = {"slug": ["title"]}
    readonly_fields = ["created_at", "updated_at"]
    list_per_page = 25
    fieldsets = [
        ("Public text", {"fields": ["title", "slug", "category", "status",
                                    "client_label", "period_text", "summary", "details"]}),
        ("Client naming (read the help text)", {
            "fields": ["client_name", "is_client_named"],
            "description": "The client name stays private unless the approval box is ticked.",
        }),
        ("Image", {"fields": ["cover_image", "cover_image_alt"]}),
        ("Display", {"fields": ["order", "is_published"]}),
        ("Info", {"fields": ["created_at", "updated_at"]}),
    ]