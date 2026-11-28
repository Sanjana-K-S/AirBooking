
from django.contrib.auth import get_user_model
from django.db.models import Q

from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView


User = get_user_model()


class AdminUserListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')

        search = request.query_params.get('search', '').strip()
        account_status = request.query_params.get('account_status', '').strip().lower()

        if search:
            users = users.filter(
                Q(username__icontains=search)
                | Q(email__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
            )

        if account_status == 'active':
            users = users.filter(is_active=True)
        elif account_status == 'inactive':
            users = users.filter(is_active=False)

        user_data = []

        for user in users:
            approval_status = None

            try:
                approval_status = getattr(user, 'approval_status', None)
            except Exception:
                pass

            user_data.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_active': user.is_active,
                'is_staff': user.is_staff,
                'is_superuser': user.is_superuser,
                'approval_status': approval_status,
                'date_joined': user.date_joined,
            })

        return Response({
            'count': len(user_data),
            'results': user_data,
        })


class AdminUserStatusView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, user_id):
        try:
            user = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response(
                {'error': 'User not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if user.is_superuser:
            return Response(
                {'error': 'Superuser accounts cannot be deactivated here.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if request.user.pk == user.pk:
            return Response(
                {'error': 'You cannot deactivate your own account.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if 'is_active' not in request.data:
            return Response(
                {'error': 'The is_active field is required.'},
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
            'message': 'User account status updated successfully.',
            'id': user.id,
            'username': user.username,
            'is_active': user.is_active,
        })
