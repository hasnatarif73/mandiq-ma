from rest_framework import serializers

from apps.services.models import Service

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    # Only published services can be chosen
    service_of_interest = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.filter(is_published=True),
        required=False,
        allow_null=True,
    )
    # Honeypot: invisible to people, so only bots fill it in.
    website = serializers.CharField(
        required=False, allow_blank=True, write_only=True, max_length=200,
        help_text="Spam trap. Must stay empty.",
    )

    class Meta:
        model = ContactMessage
        fields = [
            "name", "email", "phone", "company",
            "service_of_interest", "message", "website",
        ]
        extra_kwargs = {
            "name": {"min_length": 2},
            "message": {"min_length": 10, "max_length": 3000},
        }

    @staticmethod
    def _one_line(value):
        """Collapse tabs, newlines and repeated spaces into single spaces."""
        return " ".join(value.split())

    def validate_name(self, value):
        value = self._one_line(value)
        if len(value) < 2:
            raise serializers.ValidationError("Please enter your name.")
        return value

    def validate_company(self, value):
        return self._one_line(value)