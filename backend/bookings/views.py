
import uuid

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from flights.models import Flight
from .models import Booking
from .serializers import BookingSerializer


class BookingCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        bookings = Booking.objects.filter(
            user=request.user
        ).select_related('flight').order_by('-booked_at')

        return Response(
            BookingSerializer(bookings, many=True).data
        )

    @transaction.atomic
    def post(self, request):
        if request.user.approval_status != 'approved':
            return Response(
                {'error': 'Your account is not approved.'},
                status=status.HTTP_403_FORBIDDEN
            )

        flight_id = request.data.get('flight')
        seats = request.data.get('seats_booked', 1)

        try:
            seats = int(seats)
        except (TypeError, ValueError):
            return Response(
                {'error': 'Invalid seat quantity.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if seats < 1:
            return Response(
                {'error': 'At least one seat must be booked.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        flight = get_object_or_404(
            Flight.objects.select_for_update(),
            id=flight_id
        )

        if flight.status != 'scheduled':
            return Response(
                {'error': 'This flight is not available for booking.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if flight.available_seats < seats:
            return Response(
                {'error': 'Not enough seats available.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        booking = Booking.objects.create(
            user=request.user,
            flight=flight,
            booking_reference=uuid.uuid4().hex[:10].upper(),
            seats_booked=seats,
            total_amount=flight.price * seats
        )

        flight.available_seats -= seats
        flight.save(update_fields=['available_seats'])

        return Response(
            BookingSerializer(booking).data,
            status=status.HTTP_201_CREATED
        )


class MyBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related('flight').order_by('-booked_at')


class BookingDetailView(generics.RetrieveAPIView):
    lookup_field = 'id'
    lookup_url_kwarg = 'booking_id'
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related('flight')


class SimulatedPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, booking_id):
        booking = get_object_or_404(
            Booking.objects.select_for_update(),
            id=booking_id,
            user=request.user
        )

        if booking.status == 'cancelled':
            return Response(
                {'error': 'Cannot pay for a cancelled booking.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if booking.payment_status == 'paid':
            return Response({
                'message': 'Payment already completed.',
                'payment_status': 'paid',
                'booking_status': booking.status
            })

        booking.payment_status = 'paid'
        booking.status = 'confirmed'

        booking.save(
            update_fields=['payment_status', 'status']
        )

        return Response({
            'message': 'Payment successful! Your booking is confirmed.',
            'booking_reference': booking.booking_reference,
            'payment_status': 'paid',
            'booking_status': 'confirmed'
        })


class CancelBookingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, booking_id):
        booking = get_object_or_404(
            Booking.objects.select_for_update(),
            id=booking_id,
            user=request.user
        )

        if booking.status == 'cancelled':
            return Response(
                {'error': 'This booking is already cancelled.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if booking.payment_status == 'paid':
            return Response(
                {
                    'error': 'This booking has been paid. Refund processing is not available in this simulated payment system.'
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        flight = Flight.objects.select_for_update().get(
            id=booking.flight_id
        )

        booking.status = 'cancelled'
        booking.save(update_fields=['status'])

        flight.available_seats = min(
            flight.available_seats + booking.seats_booked,
            flight.total_seats
        )

        flight.save(update_fields=['available_seats'])

        return Response({
            'message': 'Booking cancelled successfully. Seats restored.',
            'booking_reference': booking.booking_reference,
            'booking_status': 'cancelled',
            'available_seats': flight.available_seats
        })
