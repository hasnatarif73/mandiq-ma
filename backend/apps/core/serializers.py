"""Serializers turn model instances into the JSON the frontend receives."""
from rest_framework import serializers

from .models import LegalPage, SiteSettings


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "company_name", "tagline", "short_intro",
            "phone", "whatsapp_number", "email", "address",
            "maps_url", "business_hours",
            "instagram_url", "linkedin_url", "tiktok_url", "facebook_url",
            "about_text", "mission_text", "vision_text",
        ]
        read_only_fields = fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Unapproved draft text is never sent to the public site.
        if not instance.about_approved:
            data["about_text"] = None
        if not instance.mission_vision_approved:
            data["mission_text"] = None
            data["vision_text"] = None
        return data


class LegalPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = LegalPage
        fields = ["slug", "title", "body", "is_draft", "updated_at"]
        read_only_fields = fields