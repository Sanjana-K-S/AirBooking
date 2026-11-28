
from rest_framework.permissions import BasePermission


class IsApprovedCustomer(BasePermission):
    message = 'An approved customer account is required.'

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.approval_status == 'approved'
            and not user.is_staff
        )


class IsBookingOwnerOrAdmin(BasePermission):
    message = 'You cannot access another user\'s booking.'

    def has_object_permission(self, request, view, obj):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_staff and user.is_active:
            return True

        return obj.user_id == user.id
