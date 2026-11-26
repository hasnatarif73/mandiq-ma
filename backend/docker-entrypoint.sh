#!/bin/sh
# Runs before the web server starts. Both commands are safe to repeat.
set -e
python manage.py migrate --noinput
python manage.py createcachetable
exec "$@"