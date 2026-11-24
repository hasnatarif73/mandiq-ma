from django.contrib import admin

from .models import Service, ServiceBenefit


class ServiceBenefitInline(admin.TabularInline):
    """Edit a service's benefits on the same page as the service."""

    model = ServiceBenefit
    extra = 1
    fields = ["text", "order"]


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ["title", "order", "is_published", "updated_at"]
    list_editable = ["order", "is_published"]  # quick edits from the list page
    list_filter = ["is_published"]
    search_fields = ["title", "short_description", "description"]
    prepopulated_fields = {"slug": ["title"]}  # fills the slug while you type
    readonly_fields = ["created_at", "updated_at"]
    list_per_page = 25
    inlines = [ServiceBenefitInline]
    fieldsets = [
        (None, {"fields": ["title", "slug", "short_description", "description"]}),
        ("Display", {"fields": ["icon_name", "order", "is_published"]}),
        ("Info", {"fields": ["created_at", "updated_at"]}),
    ]