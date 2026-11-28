
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False,
        style={'input_type': 'password'}
    )

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'password',
        ]
        read_only_fields = ['id']

    def validate_username(self, value):
        value = value.strip()

        if len(value) < 3:
            raise serializers.ValidationError(
                'Username must contain at least 3 characters.'
            )

        return value

    def validate_email(self, value):
        value = value.strip().lower()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )

        return value

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages)

        return value

    def validate_phone(self, value):
        value = value.strip()

        if value and not (
            value.replace('+', '', 1).replace(' ', '').replace('-', '').isdigit()
            and 7 <= len(
                value.replace('+', '').replace(' ', '').replace('-', '')
            ) <= 15
        ):
            raise serializers.ValidationError(
                'Enter a valid phone number.'
            )

        return value

    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User(**validated_data)
        user.set_password(password)
        user.approval_status = 'pending'
        user.is_active = True
        user.save()

        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        data = super().validate(attrs)

        if not self.user.is_active:
            raise serializers.ValidationError(
                'This account is inactive.'
            )

        if self.user.approval_status != 'approved':
            raise serializers.ValidationError(
                'Your account is awaiting administrator approval.'
            )

        return data
