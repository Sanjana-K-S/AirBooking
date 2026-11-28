
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    APPROVAL_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    phone = models.CharField(max_length=15, blank=True)

    approval_status = models.CharField(
        max_length=20,
        choices=APPROVAL_CHOICES,
        default='pending'
    )

    def __str__(self):
        return self.username
