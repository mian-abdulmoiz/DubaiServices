import os
from django.contrib.auth.hashers import make_password
from django.db import migrations


def one_superuser(apps, schema_editor):
    User = apps.get_model('auth', 'User')
    User.objects.filter(is_superuser=True).exclude(username='moiz').update(is_superuser=False, is_staff=False)
    User.objects.update_or_create(username='moiz', defaults={
        'password': make_password(os.environ.get('ADMIN_PASSWORD')), 'is_staff': True, 'is_superuser': True, 'is_active': True})


class Migration(migrations.Migration):
    dependencies = [('myapp', '0004_service_details'), ('auth', '__first__')]
    operations = [migrations.RunPython(one_superuser, migrations.RunPython.noop)]
