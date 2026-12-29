from django.db import migrations

DETAILS = {
    'Drain Opening': 'Blocked kitchen sinks\nShower and floor drains\nToilet blockages\nMain sewer lines',
    'Leak Repair': 'Dripping taps\nLeaking pipe joints\nBurst pipes\nLeaks under sinks',
    'Electrical Work': 'Wiring faults\nSockets and switches\nLight fittings\nTripping breakers',
    'Water Heaters': 'No hot water\nLeaking heaters\nThermostat faults\nNew heater installation',
    'Bathroom Fitting': 'Toilet installation\nMixers and showers\nWash basins\nFlush tank repair',
    'Water Pumps': 'Low water pressure\nNoisy pumps\nPump repair\nPump replacement',
}


def add(apps, schema_editor):
    Service = apps.get_model('myapp', 'service')
    for name, text in DETAILS.items():
        Service.objects.filter(name=name, includes='').update(includes=text)


class Migration(migrations.Migration):
    dependencies = [('myapp', '0003_service_includes')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
