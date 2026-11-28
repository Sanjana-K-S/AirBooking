
from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    flight_details = serializers.StringRelatedField(source='flight', read_only=True)

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = [
            'user',
            'booking_reference',
            'total_amount',
            'status',
            'payment_status',
            'booked_at',
        ]
