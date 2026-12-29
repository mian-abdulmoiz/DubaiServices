from django.db import migrations


def add(apps, schema_editor):
    Service = apps.get_model('myapp', 'service')
    for name, icon, text in [
        ('Drain Opening', 'droplet-half', 'Blocked sinks, showers and sewer lines.'),
        ('Leak Repair', 'wrench-adjustable', 'Dripping taps and leaking pipes.'),
        ('Electrical Work', 'lightning-charge', 'Wiring, sockets, lights and breakers.'),
        ('Water Heaters', 'thermometer-half', 'Heater repair and installation.'),
        ('Bathroom Fitting', 'badge-wc', 'Toilets, mixers and basins.'),
        ('Water Pumps', 'gear', 'Pump repair and pressure problems.'),
    ]:
        Service.objects.create(name=name, icon=icon, description=text)
    Area = apps.get_model('myapp', 'area')
    for name in ['International City', 'Deira', 'Al Barsha', 'JVC', 'Business Bay', 'Dubai Marina', 'Al Warqa', 'Mirdif']:
        Area.objects.create(name=name)


class Migration(migrations.Migration):
    dependencies = [('myapp', '0001_initial')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
