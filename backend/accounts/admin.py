
from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin

from .models import User
from .tasks import (
    send_account_approval_email,
    send_account_rejection_email,
)


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        'username',
        'email',
        'phone',
        'approval_status',
        'is_staff',
    )

    list_filter = ('approval_status', 'is_staff')

    fieldsets = UserAdmin.fieldsets + (
        ('Account Approval', {
            'fields': ('phone', 'approval_status'),
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Account Approval', {
            'fields': ('phone', 'approval_status'),
        }),
    )

    actions = ['approve_users', 'reject_users']

    @admin.action(description='Approve selected users')
    def approve_users(self, request, queryset):
        approved_count = 0
        email_count = 0

        for user in queryset:
            if user.is_superuser or user.approval_status == 'approved':
                continue

            user.approval_status = 'approved'
            user.save(update_fields=['approval_status'])

            if user.email:
                send_account_approval_email.delay(
                    user.username,
                    user.email
                )
                email_count += 1

            approved_count += 1

        self.message_user(
            request,
            f'{approved_count} user(s) approved. '
            f'{email_count} approval email(s) queued.',
            messages.SUCCESS
        )

    @admin.action(description='Reject selected users')
    def reject_users(self, request, queryset):
        rejected_count = 0
        email_count = 0

        for user in queryset:
            if user.is_superuser or user.approval_status == 'rejected':
                continue

            user.approval_status = 'rejected'
            user.save(update_fields=['approval_status'])

            if user.email:
                send_account_rejection_email.delay(
                    user.username,
                    user.email
                )
                email_count += 1

            rejected_count += 1

        self.message_user(
            request,
            f'{rejected_count} user(s) rejected. '
            f'{email_count} rejection email(s) queued.',
            messages.SUCCESS
        )
