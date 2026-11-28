from django.urls import path

from .views import (
    FlightListView,
    FlightDetailView,
    AdminFlightListCreateView,
    AdminFlightDetailView,
    AdminFlightStatusView,
    LiveFlightStatusView,
)

urlpatterns = [
    path('', FlightListView.as_view(), name='flight-list'),
    path('search/', FlightListView.as_view(), name='flight-search'),
    path('<int:pk>/', FlightDetailView.as_view(), name='flight-detail'),

    path(
        '<int:flight_id>/live-status/',
        LiveFlightStatusView.as_view(),
        name='live-flight-status'
    ),

    path(
        'admin/',
        AdminFlightListCreateView.as_view(),
        name='admin-flight-list-create'
    ),

    path(
        'admin/<int:pk>/',
        AdminFlightDetailView.as_view(),
        name='admin-flight-detail'
    ),

    path(
        'admin/<int:flight_id>/status/',
        AdminFlightStatusView.as_view(),
        name='admin-flight-status'
    ),
]