from rest_framework import serializers

from .models import PortfolioProject


class PortfolioProjectSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    client_name = serializers.SerializerMethodField()

    class Meta:
        model = PortfolioProject
        fields = [
            "id", "title", "slug", "category", "category_display",
            "status", "status_display", "client_label", "client_name",
            "period_text", "summary", "details",
            "cover_image", "cover_image_alt", "order",
        ]
        read_only_fields = fields

   
def get_client_name(self, obj) -> str | None:
    # The real name leaves the server only when the client approved it.
    return obj.client_name if obj.is_client_named else None
