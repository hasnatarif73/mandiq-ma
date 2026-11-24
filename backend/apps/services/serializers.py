from rest_framework import serializers

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    # Benefits are sent as a plain list of strings, already in display order
    benefits = serializers.SlugRelatedField(
        many=True, read_only=True, slug_field="text"
    )

    class Meta:
        model = Service
        fields = [
            "id", "title", "slug", "short_description", "description",
            "icon_name", "order", "benefits",
        ]
        read_only_fields = fields