from django.contrib import admin

from .models import TeamMember, TeamMemberCredential


class CredentialInline(admin.TabularInline):
    """Add education and experience rows on the member's own page."""

    model = TeamMemberCredential
    extra = 1
    fields = ["kind", "title", "organisation", "period_text", "order"]


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ["name", "role", "order", "is_published", "updated_at"]
    list_editable = ["order", "is_published"]
    list_filter = ["is_published"]
    search_fields = ["name", "role", "bio"]
    readonly_fields = ["created_at", "updated_at"]
    list_per_page = 25
    inlines = [CredentialInline]
    fieldsets = [
        (None, {"fields": ["name", "role", "bio"]}),
        ("Photo", {"fields": ["photo", "photo_alt"]}),
        ("Display", {"fields": ["order", "is_published"]}),
        ("Info", {"fields": ["created_at", "updated_at"]}),
    ]