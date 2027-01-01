from django.contrib.auth.models import User
from django.core.validators import RegexValidator, MinLengthValidator
from django.db import models


class service(models.Model):
    name = models.CharField(max_length=80)
    icon = models.CharField(max_length=40, default='tools', help_text='Bootstrap icon name')
    description = models.TextField()
    includes = models.TextField(blank=True, help_text='One item per line')
    image = models.ImageField(upload_to='services/', blank=True)
    @property
    def photo(self):
        if not self.image:
            return ''
        # Cloudinary sends a smaller, optimised copy
        return self.image.url.replace('/upload/', '/upload/f_auto,q_auto,w_800/')
    def __str__(self):
        return self.name


class area(models.Model):
    name = models.CharField(max_length=60, unique=True)

    def __str__(self):
        return self.name


class booking(models.Model):
    STATUS = [('New', 'New'), ('Confirmed', 'Confirmed'), ('Done', 'Done'), ('Cancelled', 'Cancelled')]
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=60, validators=[MinLengthValidator(3)])
    mobile = models.CharField(max_length=15, validators=[
        RegexValidator(r'^(\+971|0)5\d{8}$', 'Use a UAE mobile, e.g. 0501234567')])
    service = models.ForeignKey(service, on_delete=models.PROTECT)
    area = models.ForeignKey(area, on_delete=models.PROTECT)
    date = models.DateField()
    problem = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS, default='New')

    def __str__(self):
        return f'{self.name} - {self.service}'

class subscriber(models.Model):
    email = models.EmailField(unique=True)
    joined = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email
