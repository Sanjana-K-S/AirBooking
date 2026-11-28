import json
import urllib.parse
import urllib.request
import urllib.error

from django.conf import settings
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Flight
from .serializers import FlightSerializer
from core.permissions import IsApprovedAdmin, IsApprovedUser


class FlightListView(generics.ListAPIView):
    serializer_class = FlightSerializer
    permission_classes = [IsApprovedUser]

    def get_queryset(self):
        queryset = Flight.objects.all().order_by('departure_time')

        departure = self.request.query_params.get('departure_airport')
        arrival = self.request.query_params.get('arrival_airport')
        departure_date = self.request.query_params.get('departure_date')
        flight_status = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        available_only = self.request.query_params.get('available_only')

        if departure:
            queryset = queryset.filter(
                departure_airport__iexact=departure.strip()
            )

        if arrival:
            queryset = queryset.filter(
                arrival_airport__iexact=arrival.strip()
            )

        if departure_date:
            queryset = queryset.filter(
                departure_time__date=departure_date
            )

        if flight_status:
            queryset = queryset.filter(status=flight_status)

        if search:
            queryset = queryset.filter(
                Q(departure_city__icontains=search)
                | Q(arrival_city__icontains=search)
                | Q(airline__icontains=search)
                | Q(flight_number__icontains=search)
            )

        if available_only and available_only.lower() == 'true':
            queryset = queryset.filter(available_seats__gt=0)

        return queryset


class FlightDetailView(generics.RetrieveAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsApprovedUser]


class AdminFlightListCreateView(generics.ListCreateAPIView):
    serializer_class = FlightSerializer
    permission_classes = [IsApprovedAdmin]

    def get_queryset(self):
        return Flight.objects.all().order_by('-departure_time')


class AdminFlightDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Flight.objects.all()
    serializer_class = FlightSerializer
    permission_classes = [IsApprovedAdmin]


class AdminFlightStatusView(APIView):
    permission_classes = [IsApprovedAdmin]

    def put(self, request, flight_id):
        flight = get_object_or_404(Flight, pk=flight_id)
        new_status = request.data.get('status')

        valid_statuses = [
            choice[0]
            for choice in Flight._meta.get_field('status').choices
        ]

        if new_status not in valid_statuses:
            return Response(
                {
                    'error': (
                        'Invalid flight status. Choose scheduled, '
                        'delayed, cancelled, or completed.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        flight.status = new_status
        flight.save(update_fields=['status'])

        return Response({
            'message': 'Flight status updated successfully.',
            'flight': FlightSerializer(flight).data,
        })


class LiveFlightStatusView(APIView):
    permission_classes = [IsApprovedUser]

    def get(self, request, flight_id):
        flight = get_object_or_404(Flight, pk=flight_id)
        api_key = getattr(settings, 'AIRLABS_API_KEY', '')

        if not api_key:
            return Response(
                {'error': 'Live flight tracking is not configured.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        params = urllib.parse.urlencode({
            'api_key': api_key,
            'flight_iata': flight.flight_number,
        })

        url = f'https://airlabs.co/api/v9/flight?{params}'

        try:
            request_object = urllib.request.Request(
                url,
                headers={'User-Agent': 'AirBooking/1.0'}
            )

            with urllib.request.urlopen(
                request_object,
                timeout=10
            ) as response:
                result = json.loads(
                    response.read().decode('utf-8')
                )

            if result.get('error'):
                return Response(
                    {'error': 'Live flight information is unavailable.'},
                    status=status.HTTP_502_BAD_GATEWAY
                )

            records = result.get('response') or []

            if isinstance(records, dict):
                records = [records]

            if not records:
                return Response(
                    {
                        'message': (
                            'No live tracking information is available '
                            'for this flight.'
                        )
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            live = records[0]

            return Response({
                'flight_number': flight.flight_number,
                'flight_status': live.get('status'),
                'departure_delay': live.get('dep_delayed'),
                'arrival_delay': live.get('arr_delayed'),
                'departure_terminal': live.get('dep_terminal'),
                'departure_gate': live.get('dep_gate'),
                'arrival_terminal': live.get('arr_terminal'),
                'arrival_gate': live.get('arr_gate'),
                'aircraft': live.get('aircraft_icao'),
                'estimated_departure': live.get('dep_estimated'),
                'estimated_arrival': live.get('arr_estimated'),
                'altitude': live.get('alt'),
                'speed': live.get('speed'),
                'latitude': live.get('lat'),
                'longitude': live.get('lng'),
                'updated_at': timezone.now(),
            })

        except urllib.error.HTTPError:
            return Response(
                {'error': 'Flight tracking provider returned an error.'},
                status=status.HTTP_502_BAD_GATEWAY
            )

        except (
            urllib.error.URLError,
            TimeoutError,
            json.JSONDecodeError,
            OSError,
        ):
            return Response(
                {'error': 'Unable to retrieve live flight information.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )