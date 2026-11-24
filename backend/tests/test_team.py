import pytest
from django.core.exceptions import ValidationError
from django.urls import reverse

from apps.team.models import TeamMember, TeamMemberCredential


def test_only_published_members_are_listed(api_client):
    TeamMember.objects.create(name="Visible", role="CEO")
    TeamMember.objects.create(name="Hidden", role="CEO", is_published=False)
    data = api_client.get(reverse("team-list")).json()
    assert [m["name"] for m in data] == ["Visible"]


def test_education_comes_before_experience(api_client):
    member = TeamMember.objects.create(name="Person", role="CEO")
    TeamMemberCredential.objects.create(
        member=member, kind="experience", title="Job", organisation="Org", order=1
    )
    TeamMemberCredential.objects.create(
        member=member, kind="education", title="Degree", organisation="Uni", order=1
    )
    credentials = api_client.get(reverse("team-list")).json()[0]["credentials"]
    assert [c["kind"] for c in credentials] == ["education", "experience"]


def test_bio_is_empty_when_nothing_was_written(api_client):
    TeamMember.objects.create(name="Person", role="CEO")
    assert api_client.get(reverse("team-list")).json()[0]["bio"] == ""


def test_uploaded_photo_requires_alt_text():
    member = TeamMember(name="P", role="CEO", photo="team/photos/p.jpg", photo_alt="")
    with pytest.raises(ValidationError) as error:
        member.clean()
    assert "photo_alt" in error.value.message_dict


def test_deleting_a_member_deletes_their_credentials():
    member = TeamMember.objects.create(name="Person", role="CEO")
    TeamMemberCredential.objects.create(
        member=member, kind="education", title="Degree", organisation="Uni"
    )
    member.delete()
    assert TeamMemberCredential.objects.count() == 0