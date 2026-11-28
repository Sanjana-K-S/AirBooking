
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsApprovedUser(BasePermission):
    message = 'Your account must be approved to access this resource.'

    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if not user.is_active:
            return False

        approval_status = getattr(user, 'approval_status', None)

        if approval_status is not None:
            return approval_status == 'approved'

        return True


class IsApprovedAdmin(BasePermission):
    message = 'Administrator access is required.'

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_staff
            and getattr(user, 'approval_status', 'approved') == 'approved'
        )


class IsOwnerOrAdmin(BasePermission):
    message = 'You do not have permission to access this resource.'

    def has_object_permission(self, request, view, obj):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_staff and user.is_active:
            return True

        owner = getattr(obj, 'user', None)

        return owner is not None and owner.pk == user.pk


class ReadOnlyOrAdmin(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_staff
        )
