from django.db import transaction
from django.db.models import Sum
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from flights.models import Flight
from bookings.models import Booking

from .models import User
from .serializers import (
    RegisterSerializer,
    CustomTokenObtainPairSerializer,
)
from .tasks import send_account_approval_email


def queue_approval_email(username, email):
    if not email:
        return False

    try:
        send_account_approval_email.delay(username, email)
        return True
    except Exception:
        try:
            send_account_approval_email(username, email)
            return True
        except Exception:
            return False


class LoginRateThrottle(AnonRateThrottle):
    scope = 'login'


class IsApprovedUser(permissions.BasePermission):
    message = 'Your account must be approved to access this resource.'

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.approval_status == 'approved'
        )


class IsApprovedAdmin(permissions.BasePermission):
    message = 'Approved administrator access is required.'

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_staff
            and user.approval_status == 'approved'
        )


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [LoginRateThrottle]


class CurrentUserView(APIView):
    permission_classes = [IsApprovedUser]

    def get(self, request):
        user = request.user

        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'phone': user.phone,
            'approval_status': user.approval_status,
            'is_staff': user.is_staff,
        })


class AdminDashboardView(APIView):
    permission_classes = [IsApprovedAdmin]

    def get(self, request):
        revenue = Booking.objects.filter(
            payment_status='paid'
        ).aggregate(
            total=Sum('total_amount')
        )['total'] or 0

        return Response({
            'total_users': User.objects.count(),
            'pending_users': User.objects.filter(
                approval_status='pending'
            ).count(),
            'approved_users': User.objects.filter(
                approval_status='approved'
            ).count(),
            'rejected_users': User.objects.filter(
                approval_status='rejected'
            ).count(),
            'total_flights': Flight.objects.count(),
            'total_bookings': Booking.objects.count(),
            'confirmed_bookings': Booking.objects.filter(
                status='confirmed'
            ).count(),
            'total_revenue': revenue,
        })


class PendingUsersView(generics.ListAPIView):
    permission_classes = [IsApprovedAdmin]

    def get_queryset(self):
        return User.objects.filter(
            approval_status='pending'
        ).order_by('date_joined')

    def list(self, request, *args, **kwargs):
        users = self.get_queryset()

        data = [{
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'phone': user.phone,
            'date_joined': user.date_joined,
            'approval_status': user.approval_status,
        } for user in users]

        return Response(data)


class UserApprovalView(APIView):
    permission_classes = [IsApprovedAdmin]

    def post(self, request, user_id):
        with transaction.atomic():
            user = get_object_or_404(
                User.objects.select_for_update(),
                id=user_id
            )

            if user.is_superuser:
                return Response(
                    {'error': 'Superuser approval status cannot be changed.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if user.approval_status == 'approved':
                return Response({
                    'message': f'{user.username} is already approved.',
                    'approval_status': user.approval_status,
                })

            user.approval_status = 'approved'
            user.save(update_fields=['approval_status'])

            if user.email:
                transaction.on_commit(
                    lambda: queue_approval_email(user.username, user.email)
                )

        return Response({
            'message': f'{user.username} has been approved.',
            'email_queued': bool(user.email),
            'approval_status': user.approval_status,
        })


class UserRejectionView(APIView):
    permission_classes = [IsApprovedAdmin]

    def post(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        if user.is_superuser:
            return Response(
                {'error': 'Superuser approval status cannot be changed.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.approval_status = 'rejected'
        user.save(update_fields=['approval_status'])

        return Response({
            'message': f'{user.username} has been rejected.',
            'approval_status': user.approval_status,
        })


class AdminUserListView(generics.ListAPIView):
    permission_classes = [IsApprovedAdmin]

    def get_queryset(self):
        return User.objects.all().order_by('-date_joined')

    def list(self, request, *args, **kwargs):
        users = self.get_queryset()

        data = [{
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'phone': user.phone,
            'date_joined': user.date_joined,
            'approval_status': user.approval_status,
            'is_active': user.is_active,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
        } for user in users]

        return Response(data)


class AdminUserStatusView(APIView):
    permission_classes = [IsApprovedAdmin]

    def patch(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        if user.is_superuser or user.id == request.user.id:
            return Response(
                {'error': 'You cannot change this administrator account.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        is_active = request.data.get('is_active')

        if not isinstance(is_active, bool):
            return Response(
                {'error': 'is_active must be true or false.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.is_active = is_active
        user.save(update_fields=['is_active'])

        return Response({
            'message': (
                f'{user.username} has been '
                f'{"activated" if is_active else "deactivated"}.'
            ),
            'id': user.id,
            'is_active': user.is_active,
        })