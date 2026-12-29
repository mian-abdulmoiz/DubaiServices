from django.contrib.auth.models import User
from django.test import TestCase
from django.utils import timezone
from .models import service, area, booking


class SiteTest(TestCase):
    def test_pages_and_booking(self):
        first = service.objects.first()
        for url in ['/', '/services/', f'/services/{first.id}/', '/login/', '/signup/', '/admin/login/']:
            self.assertEqual(self.client.get(url).status_code, 200, url)
        self.client.post('/signup/', {'username': 'tester', 'password1': 'Strong-pass-2026', 'password2': 'Strong-pass-2026'})
        self.client.post('/book/', {'name': 'Test User', 'mobile': '0501234567', 'service': first.id,
                                    'area': area.objects.first().id, 'date': timezone.localdate()})
        item = booking.objects.get()
        for url in ['/bookings/', f'/bookings/{item.id}/']:
            self.assertEqual(self.client.get(url).status_code, 200, url)
        self.assertEqual(User.objects.filter(is_superuser=True).count(), 1)
        self.assertTrue(self.client.login(username='moiz', password='112233'))
        for url in ['/admin/', '/admin/myapp/booking/', f'/admin/myapp/booking/{item.id}/change/',
                    '/admin/myapp/service/add/', '/admin/myapp/area/', '/admin/auth/user/add/']:
            self.assertContains(self.client.get(url), 'css/admin.css')
