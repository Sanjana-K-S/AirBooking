
from django.urls import path

from .views import (
    BookingCreateView,
    MyBookingsView,
    BookingDetailView,
    SimulatedPaymentView,
    CancelBookingView,
)

urlpatterns = [
    path(
        '',
        BookingCreateView.as_view(),
        name='booking-create'
    ),

    path(
        'my/',
        MyBookingsView.as_view(),
        name='my-bookings'
    ),

    path(
        '<int:booking_id>/',
        BookingDetailView.as_view(),
        name='booking-detail'
    ),

    path(
        '<int:booking_id>/pay/',
        SimulatedPaymentView.as_view(),
        name='booking-payment'
    ),

    path(
        '<int:booking_id>/cancel/',
        CancelBookingView.as_view(),
        name='booking-cancel'
    ),
]
