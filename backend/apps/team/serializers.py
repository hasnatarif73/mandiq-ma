from rest_framework import serializers

from .models import TeamMember, TeamMemberCredential


class CredentialSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamMemberCredential
        fields = ["kind", "title", "organisation", "period_text"]
        read_only_fields = fields


class TeamMemberSerializer(serializers.ModelSerializer):
    credentials = CredentialSerializer(many=True, read_only=True)

    class Meta:
        model = TeamMember
        fields = [
            "id", "name", "role", "bio", "photo", "photo_alt",
            "order", "credentials",
        ]
        read_only_fields = fields