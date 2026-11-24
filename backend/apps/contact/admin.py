from django.contrib import admin

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "service_of_interest", "status", "created_at"]
    list_filter = ["status", "service_of_interest", "created_at"]
    search_fields = ["name", "email", "company", "phone", "message"]
    date_hierarchy = "created_at"
    list_per_page = 25
    actions = ["mark_as_read", "mark_as_replied"]

    # Everything the visitor sent is read-only. Only the status can be changed.
    readonly_fields = [
        "name", "email", "phone", "company", "service_of_interest",
        "message", "ip_address", "user_agent", "created_at",
    ]
    fieldsets = [
        ("Visitor", {"fields": ["name", "email", "phone", "company"]}),
        ("Enquiry", {"fields": ["service_of_interest", "message"]}),
        ("Handling", {"fields": ["status"]}),
        ("Technical details", {"fields": ["created_at", "ip_address", "user_agent"]}),
    ]

    def has_add_permission(self, request):
        return False  # messages come only from the website form

    @admin.action(description="Mark selected messages as read")
    def mark_as_read(self, request, queryset):
        updated = queryset.update(status=ContactMessage.Status.READ)
        self.message_user(request, f"{updated} message(s) marked as read.")

    @admin.action(description="Mark selected messages as replied")
    def mark_as_replied(self, request, queryset):
        updated = queryset.update(status=ContactMessage.Status.REPLIED)
        self.message_user(request, f"{updated} message(s) marked as replied.")