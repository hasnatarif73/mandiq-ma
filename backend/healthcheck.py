"""Exit code 0 if the API answers its health check, otherwise 1."""
import os
import sys
import urllib.request

# Django only answers for hosts in ALLOWED_HOSTS, so use the first one.
# The X-Forwarded-Proto header stops the HTTPS redirect from answering instead.
host = os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost").split(",")[0].strip()
request = urllib.request.Request(
    "http://127.0.0.1:8000/api/v1/health/",
    headers={"Host": host, "X-Forwarded-Proto": "https"},
)
try:
    sys.exit(0 if urllib.request.urlopen(request, timeout=4).status == 200 else 1)
except Exception:
    sys.exit(1)