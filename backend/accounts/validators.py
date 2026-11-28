
import re

from django.core.exceptions import ValidationError
from django.core.validators import validate_email


def validate_registration_data(data):
    errors = {}

    username = str(data.get('username', '')).strip()
    email = str(data.get('email', '')).strip()
    password = data.get('password', '')
    phone = str(data.get('phone', '')).strip()

    if not username:
        errors['username'] = 'Username is required.'
    elif len(username) < 3:
        errors['username'] = 'Username must contain at least 3 characters.'
    elif len(username) > 150:
        errors['username'] = 'Username cannot exceed 150 characters.'

    if not email:
        errors['email'] = 'Email is required.'
    else:
        try:
            validate_email(email)
        except ValidationError:
            errors['email'] = 'Enter a valid email address.'

    if not password:
        errors['password'] = 'Password is required.'
    elif len(password) < 8:
        errors['password'] = 'Password must contain at least 8 characters.'

    if phone and not re.fullmatch(r'\+?[0-9\s-]{7,15}', phone):
        errors['phone'] = 'Enter a valid phone number.'

    if errors:
        return errors

    return None

