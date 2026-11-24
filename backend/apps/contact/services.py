"""Business logic for contact submissions (kept out of the view)."""
import logging

from django.conf import settings
from django.core.mail import EmailMessage
from django.core.validators import validate_ipv46_address
from django.core.exceptions import ValidationError

from .models import ContactMessage

logger = logging.getLogger(__name__)


def clean_ip(value):
    """Return the value only if it is a valid IP address, else None."""
    try:
        validate_ipv46_address(value)
    except (ValidationError, TypeError):
        return None
    return value


def create_contact_message(validated_data, ip_address, user_agent):
    """Save a submission, then try to notify the agency by email."""
    message = ContactMessage.objects.create(
        **validated_data,
        ip_address=clean_ip(ip_address),
        user_agent=(user_agent or "")[:300],
    )
    notify_agency(message)
    return message


def notify_agency(message):
    """Email the agency about a new enquiry, if notifications are configured.

    A mail problem must never lose or fail a submission: the message is
    already saved in the database, so we only log the error.
    """
    recipient = settings.CONTACT_NOTIFY_EMAIL
    if not recipient:
        return False

    service = message.service_of_interest.title if message.service_of_interest else "Not specified"
    body = (
        f"New enquiry from the MANDIQ.MA website\n\n"
        f"Name: {message.name}\n"
        f"Email: {message.email}\n"
        f"Phone: {message.phone or '-'}\n"
        f"Company: {message.company or '-'}\n"
        f"Service of interest: {service}\n\n"
        f"Message:\n{message.message}\n"
    )
    try:
        EmailMessage(
            subject=f"New website enquiry from {message.name}",
            body=body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[recipient],
            reply_to=[message.email],  # pressing Reply goes to the visitor
        ).send(fail_silently=False)
    except Exception:
        logger.exception("Could not send contact notification for message %s", message.pk)
        return False
    return True