
from django.contrib import admin
from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        'booking_reference',
        'user',
        'flight',
        'seats_booked',
        'total_amount',
        'status',
        'payment_status',
        'booked_at',
    )
    list_filter = ('status', 'payment_status')
    search_fields = ('booking_reference', 'user__username')
