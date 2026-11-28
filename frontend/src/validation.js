
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[0-9]{10,15}$/;

export function validateRegistration(form) {
    const errors = {};

    if (!form.username?.trim() || form.username.trim().length < 3) {
        errors.username = 'Username must contain at least 3 characters.';
    }

    if (!emailPattern.test(form.email || '')) {
        errors.email = 'Enter a valid email address.';
    }

    if (!form.first_name?.trim()) {
        errors.first_name = 'First name is required.';
    }

    if (!form.last_name?.trim()) {
        errors.last_name = 'Last name is required.';
    }

    if (form.phone && !phonePattern.test(form.phone)) {
        errors.phone = 'Enter a valid phone number.';
    }

    if (!form.password || form.password.length < 8) {
        errors.password = 'Password must contain at least 8 characters.';
    }

    if (form.confirm_password !== undefined &&
        form.password !== form.confirm_password) {
        errors.confirm_password = 'Passwords do not match.';
    }

    return errors;
}

export function validateLogin(form) {
    const errors = {};

    if (!form.username?.trim()) {
        errors.username = 'Username is required.';
    }

    if (!form.password) {
        errors.password = 'Password is required.';
    }

    return errors;
}

export function validateFlightSearch(form) {
    const errors = {};

    if (!form.departure_airport?.trim()) {
        errors.departure_airport = 'Departure airport is required.';
    }

    if (!form.arrival_airport?.trim()) {
        errors.arrival_airport = 'Arrival airport is required.';
    }

    if (
        form.departure_airport?.trim().toUpperCase() ===
        form.arrival_airport?.trim().toUpperCase()
    ) {
        errors.arrival_airport = 'Departure and arrival airports must differ.';
    }

    if (!form.departure_date) {
        errors.departure_date = 'Select a departure date.';
    } else {
        const selected = new Date(`${form.departure_date}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selected < today) {
            errors.departure_date = 'Departure date cannot be in the past.';
        }
    }

    return errors;
}

export function validateBooking(form, availableSeats) {
    const errors = {};
    const seats = Number(form.seats);

    if (!Number.isInteger(seats) || seats < 1) {
        errors.seats = 'Select at least one seat.';
    } else if (seats > availableSeats) {
        errors.seats = `Only ${availableSeats} seats are available.`;
    }

    return errors;
}

export function validateFlight(form) {
    const errors = {};

    const required = [
        'flight_number',
        'airline',
        'departure_airport',
        'arrival_airport',
        'departure_city',
        'arrival_city',
        'departure_time',
        'arrival_time',
    ];

    required.forEach((field) => {
        if (!form[field]?.toString().trim()) {
            errors[field] = 'This field is required.';
        }
    });

    if (
        form.departure_airport &&
        form.arrival_airport &&
        form.departure_airport.toUpperCase() ===
        form.arrival_airport.toUpperCase()
    ) {
        errors.arrival_airport = 'Airports must be different.';
    }

    if (form.price !== undefined && Number(form.price) < 0) {
        errors.price = 'Price cannot be negative.';
    }

    if (
        form.total_seats !== undefined &&
        (!Number.isInteger(Number(form.total_seats)) ||
         Number(form.total_seats) < 1)
    ) {
        errors.total_seats = 'Total seats must be at least 1.';
    }

    return errors;
}

export function getApiErrorMessage(error) {
    const data = error?.response?.data;

    if (typeof data === 'string') return data;
    if (data?.detail) return data.detail;
    if (data?.message) return data.message;

    if (data && typeof data === 'object') {
        return Object.entries(data)
            .map(([field, messages]) => {
                const message = Array.isArray(messages)
                    ? messages.join(' ')
                    : String(messages);

                return `${field}: ${message}`;
            })
            .join('\n');
    }

    return error?.message || 'Something went wrong. Please try again.';
}
