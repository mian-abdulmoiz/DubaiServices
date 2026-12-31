from django.contrib.auth import views as auth
from django.urls import path
from . import views
from .forms import LoginForm

urlpatterns = [
    path('', views.home, name='home'),
    path('services/', views.services, name='services'),
    path('services/<int:pk>/', views.service_page, name='service'),
    path('signup/', views.signup, name='signup'),
    path('login/', auth.LoginView.as_view(template_name='form.html', authentication_form=LoginForm,
                                          extra_context={'title': 'Login'}, next_page='home'), name='login'),
    path('logout/', auth.LogoutView.as_view(next_page='home'), name='logout'),
    path('book/', views.book, name='book'),
    path('bookings/', views.bookings, name='bookings'),
    path('bookings/<int:pk>/', views.detail, name='detail'),
    path('about/', views.info, {'page': 'about'}, name='about'),
    path('faqs/', views.info, {'page': 'faqs'}, name='faqs'),
    path('terms/', views.info, {'page': 'terms'}, name='terms'),
    path('privacy/', views.info, {'page': 'privacy'}, name='privacy'),
    path('subscribe/', views.subscribe, name='subscribe'),
]
