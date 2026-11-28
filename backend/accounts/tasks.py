
from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail


@shared_task(
    bind=True,
    autoretry_for=(Exception,),
    retry_backoff=True,
    max_retries=3,
)
def send_account_approval_email(self, username, email):
    if not email:
        return 'No email address provided.'

    subject = 'AirBooking Account Approved'

    message = f"""
Hello {username},

Your AirBooking account has been approved successfully.

You can now log in to AirBooking and start searching and booking flights.

Thank you for choosing AirBooking!

Regards,
AirBooking Team
"""

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False,
    )

    return f'Approval email sent to {email}'


@shared_task(
    bind=True,
    autoretry_for=(Exception,),
    retry_backoff=True,
    max_retries=3,
)
def send_account_rejection_email(self, username, email):
    if not email:
        return 'No email address provided.'

    subject = 'AirBooking Account Application Update'

    message = f"""
Hello {username},

We regret to inform you that your AirBooking account application
has not been approved.

If you believe this decision was made in error, please contact
the AirBooking administration team.

Regards,
AirBooking Team
"""

    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False,
    )

    return f'Rejection email sent to {email}'
