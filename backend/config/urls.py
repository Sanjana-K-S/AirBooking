from django.contrib import admin
from django.urls import path, include

from accounts.views import (
    PendingUsersView,
    UserApprovalView,
    UserRejectionView,
    AdminUserListView,
    AdminUserStatusView,
)

from flights.views import (
    AdminFlightListCreateView,
    AdminFlightDetailView,
    AdminFlightStatusView,
)


urlpatterns = [
    path('admin/', admin.site.urls),

    # Authentication and accounts
    path('api/auth/', include('accounts.urls')),
    path('api/accounts/', include('accounts.urls')),

    # Flights
    path('api/flights/', include('flights.urls')),

    # Bookings
    path('api/bookings/', include('bookings.urls')),

    # Admin user management
    path(
        'api/admin/users/',
        AdminUserListView.as_view(),
        name='api-admin-users'
    ),

    path(
        'api/admin/users/<int:user_id>/status/',
        AdminUserStatusView.as_view(),
        name='api-admin-user-status'
    ),

    path(
        'api/admin/users/pending/',
        PendingUsersView.as_view(),
        name='api-admin-pending-users'
    ),

    path(
        'api/admin/users/<int:user_id>/approve/',
        UserApprovalView.as_view(),
        name='api-admin-approve-user'
    ),

    path(
        'api/admin/users/<int:user_id>/reject/',
        UserRejectionView.as_view(),
        name='api-admin-reject-user'
    ),

    # Admin flight management
    path(
        'api/admin/flights/',
        AdminFlightListCreateView.as_view(),
        name='api-admin-flights'
    ),

    path(
        'api/admin/flights/<int:pk>/',
        AdminFlightDetailView.as_view(),
        name='api-admin-flight-detail'
    ),

    path(
        'api/admin/flights/<int:flight_id>/status/',
        AdminFlightStatusView.as_view(),
        name='api-admin-flight-status'
    ),
]