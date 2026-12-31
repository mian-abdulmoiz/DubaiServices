from django.contrib import admin
from .models import service, area, booking


@admin.register(booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('name', 'mobile', 'service', 'area', 'date', 'status')
    list_editable = ('status',)
    list_filter = ('status', 'service', 'area')
    search_fields = ('name', 'mobile')


admin.site.register([service, area])
admin.site.site_header = 'Salman Works Admin'

# only one superuser: nobody can grant that right from the admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.models import User

admin.site.unregister(User)


@admin.register(User)
class OneSuperUserAdmin(UserAdmin):
    readonly_fields = ('is_superuser',)

from .models import subscriber
admin.site.register(subscriber)
