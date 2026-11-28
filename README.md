# AirBooking – Online Flight Booking and Management System

## 1. Project Overview

AirBooking is a web-based flight booking and management application designed to simplify flight searching, booking, payment and flight tracking. It provides separate customer and administrator functionalities through an interactive web interface.

## 2. Key Features

### Customer Module
- User registration and login
- Flight search and browsing
- Flight details viewing
- Seat selection
- Flight booking
- Online payment workflow
- Booking history and My Trips
- Flight status tracking

### Administrator Module
- Administrator dashboard
- View registered users
- Manage pending user registrations
- Approve or reject user accounts
- Email notifications for account approval and rejection
- Flight and booking management, where configured

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, Django |
| API | Django REST Framework |
| Database | SQLite |
| Background Tasks | Celery |
| Message Broker | Redis |
| Email Service | Gmail SMTP |
| Authentication | JWT |

## 4. Project Structure

```text
AirBooking/
├── backend/
│   ├── accounts/
│   ├── flights/
│   ├── bookings/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── package-lock.json
├── README.md
└── .env.example
```

## 5. Installation and Setup

### Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables using `.env.example` as a reference.

Run migrations:

```bash
python manage.py migrate
```

Start the backend:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173/`

### Redis and Celery Setup

Start Redis, then open another backend terminal:

```bash
celery -A config worker -l info --pool=solo
```

## 6. Environment Configuration

Create a `.env` file inside the backend directory using the example configuration.

Configure the Django secret key, database settings, email credentials and Celery broker settings as required.

Do not commit real passwords, email app passwords or secret keys to GitHub.

## 7. Testing

The following application workflows should be verified:

- Customer registration and authentication
- Flight search and details
- Seat selection and booking
- Payment workflow
- My Trips and flight tracking
- Administrator user approval and rejection
- Approval and rejection email notifications

## 8. Future Enhancements

- Integration with a production payment gateway
- Live airline API integration
- Deployment to a cloud platform
- Enhanced booking analytics
- Improved notification and tracking services

## 9. Conclusion

AirBooking provides an integrated platform for flight booking and administration. It combines a React frontend with a Django REST backend and supporting services to deliver customer booking workflows and administrator account management.

## API Documentation

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register/` | User registration |
| POST | `/auth/login/` | User login |
| POST | `/auth/token/refresh/` | Refresh JWT |
| GET | `/flights/search/` | Search flights |
| GET | `/flights/{id}/` | Flight details |
| POST | `/bookings/` | Create booking |
| GET | `/bookings/` | View bookings |
| GET | `/bookings/{id}/` | Booking details |
| GET | `/admin/users/pending/` | Pending users |
| POST | `/admin/users/{id}/approve/` | Approve user |
| GET | `/admin/flights/` | Flight management |
| PUT | `/admin/flights/{id}/status/` | Update flight status |

## Admin Testing Credentials
Y
Username: user@1234

Password: user@1234

## Environment Configuration

Create a `.env` file inside the backend directory and configure:

- `SECRET_KEY`
- `DEBUG`
- `ALLOWED_HOSTS`
- `EMAIL_HOST_USER`
- `EMAIL_HOST_PASSWORD`
- `DEFAULT_FROM_EMAIL`
- `CELERY_BROKER_URL`
- `CELERY_RESULT_BACKEND`