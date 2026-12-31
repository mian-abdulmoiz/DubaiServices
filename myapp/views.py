from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404
from .forms import BookingForm, SignupForm
from .models import service, area, booking


def home(request):
    return render(request, 'home.html', {'services': service.objects.all(), 'areas': area.objects.all()})


def services(request):
    q = request.GET.get('q', '')
    return render(request, 'services.html', {'services': service.objects.filter(name__icontains=q), 'q': q})


def service_page(request, pk):
    item = get_object_or_404(service, pk=pk)
    others = service.objects.exclude(pk=pk)[:3]
    return render(request, 'service.html', {'item': item, 'services': others})


def signup(request):
    form = SignupForm(request.POST or None)
    if form.is_valid():
        login(request, form.save())
        return redirect('home')
    return render(request, 'form.html', {'form': form, 'title': 'Create account'})


@login_required
def book(request):
    form = BookingForm(request.POST or None, initial={'service': request.GET.get('service')})
    if form.is_valid():
        item = form.save(commit=False)
        item.user = request.user
        item.save()
        messages.success(request, 'Booking sent. We will call you to confirm.')
        return redirect('bookings')
    return render(request, 'form.html', {'form': form, 'title': 'Book a visit'})


@login_required
def bookings(request):
    q = request.GET.get('q', '')
    items = booking.objects.filter(user=request.user, service__name__icontains=q).order_by('-id')
    return render(request, 'bookings.html', {'items': items, 'q': q})


@login_required
def detail(request, pk):
    item = get_object_or_404(booking, pk=pk, user=request.user)
    return render(request, 'detail.html', {'item': item})

from django import forms
from django.views.decorators.http import require_POST
from .models import subscriber


def info(request, page):
    return render(request, 'info.html', {'page': page})


@require_POST
def subscribe(request):
    try:
        email = forms.EmailField().clean(request.POST.get('email'))
        subscriber.objects.get_or_create(email=email.lower())
        messages.success(request, 'Thank you for subscribing.')
    except forms.ValidationError:
        messages.success(request, 'Please enter a valid email.')
    return redirect('home')
