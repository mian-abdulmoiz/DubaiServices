from django import forms
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.utils import timezone
from .models import booking


class Bootstrap:
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            css = 'form-select' if isinstance(field.widget, forms.Select) else 'form-control'
            field.widget.attrs['class'] = css


class LoginForm(Bootstrap, AuthenticationForm):
    pass


class SignupForm(Bootstrap, UserCreationForm):
    pass


class BookingForm(Bootstrap, forms.ModelForm):
    class Meta:
        model = booking
        exclude = ['user', 'status']
        widgets = {'date': forms.DateInput(attrs={'type': 'date'}),
                   'problem': forms.Textarea(attrs={'rows': 3})}

    def clean_date(self):
        date = self.cleaned_data['date']
        if date < timezone.localdate():
            raise forms.ValidationError('Choose today or a later date.')
        return date
