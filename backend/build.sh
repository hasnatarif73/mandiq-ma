#!/usr/bin/env bash
# Runs on Render at build time. Stops at the first error.
set -o errexit

pip install -r requirements/prod.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input
python manage.py createcachetable            # rate-limit counter table (safe to repeat)

# Loads the PDF content. It only creates missing records, but it would re-create
# anything the client deleted on purpose, so switch it off after the first deploy.
if [ "$RUN_SEED" = "true" ]; then
  python manage.py seed_content
fi

# Creates the admin account. Free plans have no shell, so this is the only way.
# The "|| true" keeps later deploys from failing because the account exists.
if [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
  python manage.py createsuperuser --noinput || true
fi