from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    LoginView,
    CurrentUserView,
    AdminDashboardView,
    PendingUsersView,
    UserApprovalView,
    UserRejectionView,
    AdminUserListView,
    AdminUserStatusView,
)

urlpatterns = [
    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),

    # Current user
    path('me/', CurrentUserView.as_view(), name='current-user'),

    # Admin dashboard
    path(
        'admin-dashboard/',
        AdminDashboardView.as_view(),
        name='admin-dashboard'
    ),

    # User management
    path(
        'admin/users/',
        AdminUserListView.as_view(),
        name='admin-users'
    ),
    path(
        'admin/users/pending/',
        PendingUsersView.as_view(),
        name='pending-users'
    ),
    path(
        'admin/users/<int:user_id>/approve/',
        UserApprovalView.as_view(),
        name='approve-user'
    ),
    path(
        'admin/users/<int:user_id>/reject/',
        UserRejectionView.as_view(),
        name='reject-user'
    ),
    path(
        'admin/users/<int:user_id>/status/',
        AdminUserStatusView.as_view(),
        name='user-status'
    ),
]