"""Load the initial website content from the client's information pack.

Usage:
    python manage.py seed_content              creates missing records only
    python manage.py seed_content --overwrite  also resets existing records to the seed text
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.core import seed_data
from apps.core.models import LegalPage, SiteSettings
from apps.portfolio.models import PortfolioProject
from apps.services.models import Service, ServiceBenefit
from apps.team.models import TeamMember, TeamMemberCredential


class Command(BaseCommand):
    help = "Load the services, portfolio, leadership and draft legal pages from the client's PDF."

    def add_arguments(self, parser):
        parser.add_argument(
            "--overwrite",
            action="store_true",
            help="Reset existing records to the seed text. This DISCARDS edits made in the admin.",
        )

    def _upsert(self, model, lookup, defaults):
        if self.overwrite:
            return model.objects.update_or_create(**lookup, defaults=defaults)
        return model.objects.get_or_create(**lookup, defaults=defaults)

    @transaction.atomic
    def handle(self, *args, **options):
        self.overwrite = options["overwrite"]
        created = {"services": 0, "portfolio": 0, "team": 0, "legal": 0}

        # Creates the settings row with the PDF defaults. The approval flags
        # default to False and are never changed here.
        SiteSettings.load()

        for position, item in enumerate(seed_data.SERVICES, start=1):
            item = dict(item)
            benefits = item.pop("benefits")
            slug = item.pop("slug")
            service, was_created = self._upsert(
                Service, {"slug": slug}, {**item, "order": position, "is_published": True}
            )
            if was_created or self.overwrite:
                service.benefits.all().delete()
                ServiceBenefit.objects.bulk_create(
                    [ServiceBenefit(service=service, text=text, order=i)
                     for i, text in enumerate(benefits, start=1)]
                )
            created["services"] += was_created

        for item in seed_data.PORTFOLIO:
            item = dict(item)
            slug = item.pop("slug")
            _, was_created = self._upsert(
                PortfolioProject, {"slug": slug}, {**item, "is_published": True}
            )
            created["portfolio"] += was_created

        for item in seed_data.TEAM:
            item = dict(item)
            credentials = item.pop("credentials")
            name = item.pop("name")
            member, was_created = self._upsert(
                TeamMember, {"name": name}, {**item, "is_published": True}
            )
            if was_created or self.overwrite:
                member.credentials.all().delete()
                TeamMemberCredential.objects.bulk_create(
                    [TeamMemberCredential(member=member, **c) for c in credentials]
                )
            created["team"] += was_created

        for item in seed_data.LEGAL_PAGES:
            item = dict(item)
            slug = item.pop("slug")
            # is_draft stays True: only a human reviewer should clear it
            _, was_created = self._upsert(LegalPage, {"slug": slug}, {**item, "is_draft": True})
            created["legal"] += was_created

        self.stdout.write(self.style.SUCCESS(
            "Seed complete. Created: "
            f"{created['services']} services, {created['portfolio']} portfolio entries, "
            f"{created['team']} team members, {created['legal']} legal pages."
        ))
        if self.overwrite:
            self.stdout.write(self.style.WARNING("--overwrite was used: existing records were reset."))